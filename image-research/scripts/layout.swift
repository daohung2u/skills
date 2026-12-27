import Foundation

// Phần tính toán của montage: đọc tham số, xếp ô, co ảnh, ghi nhãn. Không đụng file hay màn hình.

struct MontageArguments: Equatable {
  let output: String
  let cellWidth: Double
  let cellHeight: Double
  let columns: Int
  let files: [String]
}

// Trả nil khi thiếu tham số, số không dương hoặc không có ảnh nào.
func parseArguments(_ arguments: [String]) -> MontageArguments? {
  guard arguments.count >= 5,
    let width = Double(arguments[1]), width > 0, width.isFinite,
    let height = Double(arguments[2]), height > 0, height.isFinite,
    let columns = Int(arguments[3]), columns > 0
  else { return nil }
  return MontageArguments(
    output: arguments[0], cellWidth: width, cellHeight: height, columns: columns, files: Array(arguments[4...]))
}

struct Grid {
  static let padding = 6.0
  static let labelHeight = 22.0

  let cellWidth: Double
  let cellHeight: Double
  let columns: Int
  let count: Int

  var rows: Int { (count + columns - 1) / columns }
  var width: Double { Double(columns) * (cellWidth + Grid.padding) + Grid.padding }
  var height: Double { Double(rows) * (cellHeight + Grid.labelHeight + Grid.padding) + Grid.padding }

  // Góc trên bên trái của ô (gồm cả nhãn), gốc toạ độ ở góc trên bên trái tờ xem.
  func origin(of index: Int) -> (x: Double, y: Double) {
    let row = index / columns
    let column = index % columns
    return (
      Grid.padding + Double(column) * (cellWidth + Grid.padding),
      Grid.padding + Double(row) * (cellHeight + Grid.labelHeight + Grid.padding)
    )
  }
}

// Co ảnh cho vừa ô, giữ tỉ lệ.
func fit(width: Double, height: Double, into cellWidth: Double, _ cellHeight: Double) -> (width: Double, height: Double) {
  let scale = min(cellWidth / width, cellHeight / height)
  return (width * scale, height * scale)
}

// `pixels` là nil khi không đọc được ảnh.
func label(path: String, pixels: (width: Int, height: Int)?) -> String {
  let name = (path as NSString).lastPathComponent
  guard let pixels else { return "\(name)  KHÔNG ĐỌC ĐƯỢC" }
  return "\(name)  \(pixels.width)x\(pixels.height)"
}
