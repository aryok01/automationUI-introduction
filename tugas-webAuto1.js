// =====================================================
// IMPORT LIBRARY
// =====================================================

// Selenium WebDriver untuk mengontrol browser
const { Builder, By, until } = require("selenium-webdriver");

// Assert untuk memeriksa hasil test
const assert = require("assert");

// Konfigurasi Chrome
const chrome = require("selenium-webdriver/chrome");

// =====================================================
// KONFIGURASI
// =====================================================

// URL website yang akan diuji
const BASE_URL = "https://belajar-bareng.onrender.com/";

// Akun user biasa untuk test Login
const LOGIN_USERNAME = "belajarbareng";
const LOGIN_PASSWORD = "belajarbareng";

// Timeout maksimal menunggu elemen website
const TIMEOUT = 15000;

// =====================================================
// HELPER FUNCTIONS
// =====================================================

// Membuka browser Chrome
async function openBrowser() {
  const options = new chrome.Options();

  const driver = await new Builder()
    .forBrowser("chrome")
    .setChromeOptions(options)
    .build();

  await driver.manage().window().maximize();

  return driver;
}

// Membuka halaman website
async function openWebsite(driver) {
  await driver.get(BASE_URL);
}

// Mencari elemen dan menunggu sampai terlihat
async function waitVisible(driver, locator) {
  const element = await driver.wait(until.elementLocated(locator), TIMEOUT);
  await driver.wait(until.elementIsVisible(element), TIMEOUT);
  return element;
}

// Mengisi form login
async function performLogin(driver, username, password) {
  // Locator langsung untuk kolom username
  const usernameField = await waitVisible(driver, By.id("username"));

  // Locator langsung untuk kolom password
  const passwordInput = await waitVisible(driver, By.id("password"));

  // Locator langsung untuk tombol login
  const loginButton = await waitVisible(driver, By.id("sign-in-submit"));

  // Mengisi username
  await usernameField.clear();
  if (username) {
    await usernameField.sendKeys(username);
  }

  // Mengisi password
  await passwordInput.clear();
  if (password) {
    await passwordInput.sendKeys(password);
  }

  // Klik tombol login
  await loginButton.click();
}

// Login dan memastikan user berhasil masuk
async function loginSuccessfully(driver, username, password) {
  await openWebsite(driver);

  await performLogin(driver, username, password);

  // Memastikan menu Logout muncul setelah login
  await waitVisible(driver, By.id("logout-btn"));
}

// Membuka halaman Add User
async function openAddUserPage(driver) {
  await loginSuccessfully(driver, LOGIN_USERNAME, LOGIN_PASSWORD);
  const addButton = await driver.wait(
    until.elementLocated(By.id("add-user-button")),
    10000,
  );
  await driver.wait(until.elementIsVisible(addButton), 5000);
  await addButton.click();
}

// Mengisi form Add User
async function fillAddUserForm(driver, userName, userAge) {
  // Locator langsung untuk kolom Name
  const nameInput = await waitVisible(driver, By.id("add-username"));
  // Locator langsung untuk kolom Email
  const ageInput = await waitVisible(driver, By.id("add-user-age"));

  // Mengisi kolom Name
  await nameInput.clear();
  if (userName !== null) {
    await nameInput.sendKeys(userName);
  }

  // Mengisi kolom Age
  await ageInput.clear();
  if (userAge !== null) {
    await ageInput.sendKeys(userAge);
  }
}

// Klik tombol submit pada form Add User
async function submitAddUser(driver) {
  const submitButton = await waitVisible(driver, By.id("submit-new-user"));
  await submitButton.click();
}

async function addUserSuccessfully(driver) {
  try {
    const success = await driver.wait(
      until.elementLocated(By.css(".Toastify__toast--success")),
      5000,
    );

    await driver.wait(until.elementIsVisible(success), 5000);

    return true;
  } catch (error) {
    return false;
  }
}

// Memeriksa validasi HTML pada form Login
async function isFormValid(driver) {
  return await driver.executeScript(`
        const form = document.querySelector('#login-form');
        if (!form) {
            throw new Error('Form Login tidak ditemukan!');
        }
        return form.reportValidity();
    `);
}

// Memeriksa apakah pesan error login tampil
async function loginHasErrorMessage(driver) {
  try {
    const error = await driver.wait(
      until.elementLocated(By.css(".Toastify__toast--error")),
      5000,
    );

    await driver.wait(until.elementIsVisible(error), 5000);

    return true;
  } catch (error) {
    return false;
  }
}

// Memeriksa apakah pesan error username sudah didaftar tampil
async function addUsernameHasErrorMessage(driver) {
  try {
    const error = await driver.wait(
      until.elementLocated(By.css(".Toastify__toast--warning")),
      5000,
    );

    await driver.wait(until.elementIsVisible(error), 5000);

    return true;
  } catch (error) {
    return false;
  }
}

// Membuat username secara random
function generateRandomUsername() {
  return "user_" + Math.random().toString(36).substring(2, 8);
}

// Membuat age secara random
function generateRandomAge() {
  return Math.floor(Math.random() * (60 - 18 + 1)) + 18;
}

// =====================================================
// TEST SUITE
// =====================================================

describe("Tugas Automatasi Web 1", function () {
  // Memberikan waktu maksimal untuk setiap test
  this.timeout(60000);

  let driver;

  // Membuka browser sebelum setiap test case
  beforeEach(async function () {
    driver = await openBrowser();
  });

  // Menutup browser setelah setiap test case
  afterEach(async function () {
    if (driver) {
      await driver.quit();
      driver = null;
    }
  });

  // =================================================
  // MODULE 1: LOGIN
  // =================================================

  describe("LOGIN TEST", function () {
    // TC_LOGIN_001
    it("TC_LOGIN_001 - Login menggunakan credential valid", async function () {
      await loginSuccessfully(driver, LOGIN_USERNAME, LOGIN_PASSWORD);
      assert.ok(true, "User berhasil login");
    });

    // TC_LOGIN_002
    it("TC_LOGIN_002 - Login menggunakan password salah", async function () {
      await openWebsite(driver);

      await performLogin(driver, LOGIN_USERNAME, "WrongPassword123!");

      // Memastikan user tidak berhasil login
      const errorDisplayed = await loginHasErrorMessage(driver);
      //console.log("Error message displayed:", errorDisplayed);
      assert.strictEqual(errorDisplayed, true, "Invalid username or password!");
    });

    // TC_LOGIN_003
    it("TC_LOGIN_003 - Login dengan kedua kolom kosong", async function () {
      await openWebsite(driver);

      // Klik tombol Sign In tanpa mengisi field
      await driver.findElement(By.id("sign-in-submit")).click();

      // Memeriksa validasi form
      const formValid = await isFormValid(driver);

      assert.strictEqual(
        formValid,
        false,
        "Form seharusnya tidak valid ketika kedua field kosong",
      );
    });
  });

  // =================================================
  // MODULE 2: ADD USER
  // Total: 12 Test Cases
  // =================================================

  describe("ADD USER TEST", function () {
    // TC_USER_001
    it("TC_USER_001 - Admin berhasil menambahkan user baru", async function () {
      await openAddUserPage(driver);
      const randomUsername = generateRandomUsername();
      const randomAge = generateRandomAge();
      await fillAddUserForm(driver, randomUsername, randomAge);
      await submitAddUser(driver);
      const successMessage = await addUserSuccessfully(driver);
      assert.ok(successMessage, "User baru berhasil ditambahkan");
    });

    // TC_USER_002
    it("TC_USER_002 - Add User ditolak jika username sudah terdaftar", async function () {
      await openAddUserPage(driver);
      await fillAddUserForm(driver, "arman", generateRandomAge());
      await submitAddUser(driver);
      const errorDisplayed = await addUsernameHasErrorMessage(driver);
      assert.strictEqual(errorDisplayed, true, "Username sudah terdaftar!");
    });
  });
});
