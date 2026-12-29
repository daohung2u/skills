// Đọc chữ trong ảnh bằng Vision của macOS. In JSON [{text,x,y,w,h}] theo pixel của ảnh.
// swift ocr.swift <ảnh> [chữ cần tìm]   có chữ cần tìm thì chỉ in chỗ khớp, khung ôm đúng phần khớp.
import Vision
import AppKit

let args = CommandLine.arguments
guard args.count >= 2, let img = NSImage(contentsOfFile: args[1]),
      let cg = img.cgImage(forProposedRect: nil, context: nil, hints: nil) else {
  FileHandle.standardError.write("không đọc được ảnh\n".data(using: .utf8)!); exit(1)
}
let W = CGFloat(cg.width), H = CGFloat(cg.height)
let req = VNRecognizeTextRequest()
req.recognitionLevel = .accurate
req.recognitionLanguages = ["vi-VN", "en-US"]
try VNImageRequestHandler(cgImage: cg).perform([req])
var out: [[String: Any]] = []
// Thứ tự đọc: trên xuống, trái sang.
let lines = (req.results ?? []).sorted { abs($0.boundingBox.maxY - $1.boundingBox.maxY) > 0.008 ? $0.boundingBox.maxY > $1.boundingBox.maxY : $0.boundingBox.minX < $1.boundingBox.minX }
for o in lines {
  guard let t = o.topCandidates(1).first else { continue }
  func add(_ bb: CGRect) {
    out.append(["text": t.string, "x": bb.minX * W, "y": (1 - bb.maxY) * H, "w": bb.width * W, "h": bb.height * H])
  }
  guard args.count > 2 else { add(o.boundingBox); continue }
  // Một dòng có thể chứa chữ đó nhiều lần: đếm hết, kẻo che sót.
  var from = t.string.startIndex
  while let r = t.string.range(of: args[2], options: [.caseInsensitive, .diacriticInsensitive], range: from..<t.string.endIndex) {
    add((try? t.boundingBox(for: r))?.boundingBox ?? o.boundingBox)
    from = r.upperBound
  }
}
print(String(data: try JSONSerialization.data(withJSONObject: out), encoding: .utf8)!)
