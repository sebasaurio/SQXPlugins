
const fs = require("fs");
const path = require("path");

describe("dirKey", () => {
  let dirKey;

  beforeAll(() => {
    const htmlPath = path.join(__dirname, "../index.html");
    const htmlContent = fs.readFileSync(htmlPath, "utf-8");

    // Extract the dirKey function from index.html
    const functionRegex = /function dirKey\(t\)\{.*?\}/;
    const match = htmlContent.match(functionRegex);
    if (match) {
      eval(`dirKey = ${match[0]}`);
    } else {
      throw new Error("Could not find dirKey function in index.html");
    }
  });

  test("should return long for inputs 1, 3, 5, 7", () => {
    expect(dirKey(1)).toBe("long");
    expect(dirKey(3)).toBe("long");
    expect(dirKey(5)).toBe("long");
    expect(dirKey(7)).toBe("long");
    expect(dirKey("1")).toBe("long");
  });

  test("should return short for inputs 2, 4, 6, 8", () => {
    expect(dirKey(2)).toBe("short");
    expect(dirKey(4)).toBe("short");
    expect(dirKey(6)).toBe("short");
    expect(dirKey(8)).toBe("short");
    expect(dirKey("2")).toBe("short");
  });

  test("should return other for other inputs", () => {
    expect(dirKey(0)).toBe("other");
    expect(dirKey(9)).toBe("other");
    expect(dirKey(10)).toBe("other");
    expect(dirKey(-1)).toBe("other");
    expect(dirKey("other")).toBe("other");
    expect(dirKey(null)).toBe("other");
    expect(dirKey(undefined)).toBe("other");
  });
});
