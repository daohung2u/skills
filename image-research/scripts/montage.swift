import AppKit

// Ghép nhiều ảnh thành một tờ xem JPEG, mỗi ô ghi tên file và cỡ điểm ảnh thật. Phần tính toán ở layout.swift.

let usage = "usage: montage <out.jpg> <cell width> <cell height> <columns> <image...>\n"

func fail(_ message: String) {
  FileHandle.standardError.write(Data(message.utf8))
}

// Cỡ điểm ảnh, không phải cỡ theo point: ảnh chụp màn hình Retina có size chỉ bằng nửa.
func pixelSize(of image: NSImage) -> (width: Int, height: Int) {
  let width = image.representations.map(\.pixelsWide).max() ?? 0
  let height = image.representations.map(\.pixelsHigh).max() ?? 0
  return width > 0 && height > 0 ? (width, height) : (Int(image.size.width), Int(image.size.height))
}

func readImage(_ path: String) -> NSImage? {
  guard let image = NSImage(contentsOfFile: path), image.size.width > 0, image.size.height > 0 else { return nil }
  return image
}

@main
struct Montage {
  static func main() {
    guard let arguments = parseArguments(Array(CommandLine.arguments.dropFirst())) else {
      fail(usage)
      exit(1)
    }
    let grid = Grid(
      cellWidth: arguments.cellWidth, cellHeight: arguments.cellHeight, columns: arguments.columns,
      count: arguments.files.count)
    guard
      let sheet = NSBitmapImageRep(
        bitmapDataPlanes: nil, pixelsWide: Int(grid.width), pixelsHigh: Int(grid.height), bitsPerSample: 8,
        samplesPerPixel: 4, hasAlpha: true, isPlanar: false, colorSpaceName: .deviceRGB, bytesPerRow: 0, bitsPerPixel: 0)
    else {
      fail("cannot create a \(Int(grid.width))x\(Int(grid.height)) sheet\n")
      exit(1)
    }

    var unreadable = 0
    NSGraphicsContext.saveGraphicsState()
    NSGraphicsContext.current = NSGraphicsContext(bitmapImageRep: sheet)
    NSColor.white.setFill()
    NSRect(x: 0, y: 0, width: grid.width, height: grid.height).fill()
    for (index, path) in arguments.files.enumerated() {
      let origin = grid.origin(of: index)
      let top = grid.height - origin.y  // AppKit đặt gốc toạ độ ở góc dưới bên trái
      let image = readImage(path)
      let text = label(path: path, pixels: image.map(pixelSize))
      if let image {
        let size = fit(width: image.size.width, height: image.size.height, into: grid.cellWidth, grid.cellHeight)
        image.draw(
          in: NSRect(
            x: origin.x + (grid.cellWidth - size.width) / 2,
            y: top - Grid.labelHeight - grid.cellHeight + (grid.cellHeight - size.height) / 2,
            width: size.width, height: size.height))
        print(text)
      } else {
        unreadable += 1
        fail("cannot read \(path)\n")
      }
      (text as NSString).draw(
        at: NSPoint(x: origin.x, y: top - 18),
        withAttributes: [
          .font: NSFont.monospacedSystemFont(ofSize: 13, weight: .regular),
          .foregroundColor: image == nil ? NSColor.red : NSColor.black,
        ])
    }
    NSGraphicsContext.restoreGraphicsState()

    do {
      let jpeg = sheet.representation(using: .jpeg, properties: [.compressionFactor: 0.85])
      try (jpeg ?? Data()).write(to: URL(fileURLWithPath: arguments.output))
    } catch {
      fail("cannot write \(arguments.output): \(error.localizedDescription)\n")
      exit(1)
    }
    exit(unreadable == 0 ? 0 : 1)
  }
}
