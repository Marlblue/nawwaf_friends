import { catatJendelaBaru, expect, jendelaDibuka, test } from "./bantu";

test("beranda tampil", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Nawwaf & Friends/);
  await expect(page.locator("h1")).toHaveCount(1);
});

test("menu: tab dan kata kunci dari URL terbaca", async ({ page }) => {
  await page.goto("/menu?kategori=aqiqah");
  await expect(page.locator('[aria-pressed="true"]').first()).toHaveText("Aqiqah");

  await page.goto("/menu?q=mandhi");
  await expect(page.getByRole("searchbox").or(page.locator("input[type=search]")).first()).toHaveValue("mandhi");
  await expect(page.getByRole("button", { name: /^Tambah Nasi Mandhi Omelet/ })).toBeVisible();
  await expect(page.getByRole("button", { name: /^Tambah Nasi Kebuli Omelet/ })).toHaveCount(0);
});

test("pesan: dari menu sampai pesan WhatsApp tersusun", async ({ page }) => {
  await catatJendelaBaru(page);
  await page.goto("/menu");
  await page.getByRole("button", { name: "Tambah Nasi Mandhi Omelet ke keranjang" }).click();
  await expect(page.getByRole("button", { name: "Keranjang, 1 item" })).toBeVisible();

  await page.goto("/order");
  await page.locator("#name").fill("Tes Otomatis");
  await page.locator("#phone").fill("081234567890");
  await page.locator("#address").fill("Jl. Tes No. 1");
  await page.getByRole("button", { name: "Kirim Pesanan via WhatsApp" }).click();

  await expect(page.getByRole("heading", { name: /siap dikirim/ })).toBeVisible();
  const [wa] = await jendelaDibuka(page);
  const pesan = new URL(wa).searchParams.get("text") ?? "";
  expect(wa).toMatch(/^https:\/\/(wa\.me|api\.whatsapp\.com)\//);
  expect(pesan).toContain("*Nama:* Tes Otomatis");
  expect(pesan).toContain("Nasi Mandhi Omelet x1");
  // Keranjang dikosongkan setelah pesanan terkirim.
  await expect(page.getByRole("button", { name: "Keranjang, 0 item" })).toBeVisible();
});

test("artikel tampil", async ({ page }) => {
  await page.goto("/artikel");
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("pencarian artikel tanpa hasil", async ({ page }) => {
  // Kata kunci yang pasti tidak ada, supaya tes tidak bergantung pada isi Sanity.
  await page.goto("/artikel?q=zzqxjk");
  await expect(page.getByRole("searchbox", { name: "Cari artikel" })).toHaveValue("zzqxjk");
  await expect(page.getByText("Tidak ada artikel untuk")).toBeVisible();
  await page.getByRole("link", { name: "Lihat semua artikel" }).click();
  await expect(page).toHaveURL(/\/artikel$/);
  await expect(page.getByRole("searchbox", { name: "Cari artikel" })).toHaveValue("");
});

test("ramadhan: paket dan tanggal tersusun jadi pesan WhatsApp", async ({ page }) => {
  await catatJendelaBaru(page);
  await page.goto("/ramadhan");
  await expect(page.locator("h1")).toHaveCount(1);
  // Formnya hilang sendiri sesudah Ramadhan (lib/musim.ts), dan itu bukan kerusakan.
  test.skip((await page.locator("#reservasi").count()) === 0, "reservasi Ramadhan sedang ditutup");

  await page.getByRole("radio", { name: /Private Room/ }).check();
  await expect(page.locator("#rsv-orang")).toHaveValue("20");
  await page.locator("#rsv-tanggal").fill((await page.locator("#rsv-tanggal").getAttribute("max"))!);
  await page.locator("#rsv-nama").fill("Tes Otomatis");

  // Melebihi kapasitas ruang: ditahan browser, WhatsApp tidak terbuka.
  await page.locator("#rsv-orang").fill("31");
  await page.getByRole("button", { name: "Kirim reservasi via WhatsApp" }).click();
  expect(await jendelaDibuka(page)).toHaveLength(0);

  await page.locator("#rsv-orang").fill("25");
  await page.getByRole("button", { name: "Kirim reservasi via WhatsApp" }).click();
  await expect(page.getByText("WhatsApp dibuka.")).toBeVisible();
  const pesan = new URL((await jendelaDibuka(page))[0]).searchParams.get("text") ?? "";
  expect(pesan).toContain("*Paket:* Private Room");
  expect(pesan).toContain("*Jumlah orang:* 25");
});
