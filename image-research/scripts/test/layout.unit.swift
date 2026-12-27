// Test đơn vị của layout.swift. Mỗi dòng in ra là «ok <tên>» hoặc «not ok <tên>»; layout.unit.test.mjs đọc các dòng này.

@main
struct LayoutTests {
  static func check(_ name: String, _ passed: Bool) {
    print("\(passed ? "ok" : "not ok") \(name)")
  }

  static func main() {
    let valid = ["out.jpg", "360", "300", "4", "a.jpg", "b.jpg"]
    check(
      "parseArguments: reads every argument in order",
      parseArguments(valid)
        == MontageArguments(output: "out.jpg", cellWidth: 360, cellHeight: 300, columns: 4, files: ["a.jpg", "b.jpg"]))
    check("parseArguments: no arguments is refused", parseArguments([]) == nil)
    check("parseArguments: no image is refused", parseArguments(Array(valid.prefix(4))) == nil)
    check("parseArguments: one image is enough", parseArguments(Array(valid.prefix(5)))?.files == ["a.jpg"])
    for (name, index, value) in [
      ("zero cell width", 1, "0"), ("negative cell height", 2, "-1"), ("infinite cell width", 1, "inf"),
      ("text as cell height", 2, "wide"), ("zero columns", 3, "0"), ("fractional columns", 3, "1.5"),
    ] {
      var arguments = valid
      arguments[index] = value
      check("parseArguments: \(name) is refused", parseArguments(arguments) == nil)
    }

    func grid(_ count: Int) -> Grid { Grid(cellWidth: 100, cellHeight: 80, columns: 3, count: count) }
    check("Grid: a full row stays one row", grid(3).rows == 1)
    check("Grid: one more image opens a new row", grid(4).rows == 2)
    check("Grid: size counts padding and labels", grid(4).width == 324 && grid(4).height == 222)
    check("Grid: first cell starts after the padding", grid(4).origin(of: 0) == (6, 6))
    check("Grid: the image after a full row starts the next row", grid(4).origin(of: 3) == (6, 114))

    check("fit: a wide image fills the cell width", fit(width: 400, height: 100, into: 200, 200) == (200, 50))
    check("fit: a tall image fills the cell height", fit(width: 100, height: 400, into: 200, 200) == (50, 200))
    check("fit: a small image is enlarged to the cell", fit(width: 10, height: 10, into: 200, 100) == (100, 100))

    check("label: file name without its folder, then pixels", label(path: "/tmp/x/a b.jpg", pixels: (1600, 900)) == "a b.jpg  1600x900")
    check("label: an unreadable image says so", label(path: "x/a.jpg", pixels: nil) == "a.jpg  KHÔNG ĐỌC ĐƯỢC")
  }
}
