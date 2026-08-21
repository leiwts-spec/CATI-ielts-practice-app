import re

with open('src/pages/TeacherDashboard.tsx', 'r') as f:
    content = f.read()

content = re.sub(r'updated = saveLesson\(extractedTest\);\s*totalQ \+= extractedTest\.totalQuestions;\s*if \(idx === 0\) \{\s*setSelectedLesson\(extractedTest\);\s*\}', r'totalQ += extractedTest.totalQuestions;\n          updated.push(extractedTest);', content)
content = re.sub(r'let updated = \[\.\.\.lessons\];', r'let updated: ExtractedTest[] = [];', content)
content = content.replace("setLessons(updated);\n        setImportUrl('');\n        setSuccessMsg(`Đã trích xuất thành công ${result.tests.length} bài thi từ URL! (Tổng cộng ${totalQ} câu hỏi)`);", "setPendingTests(updated);\n        setImportUrl('');\n        setSuccessMsg(`Đã trích xuất xong ${result.tests.length} bài thi. Vui lòng duyệt và lưu vào thư viện.`);")

content = content.replace("let successCount = 0;", "let successCount = 0;\n    let pendingBuffer: ExtractedTest[] = [];")
content = re.sub(r'const updated = saveLesson\(extractedTest\);\s*setLessons\(updated\);\s*if \(files\.length === 1 && testIdx === 0\) \{\s*setSelectedLesson\(extractedTest\);\s*\}', r'pendingBuffer.push(extractedTest);', content)
content = re.sub(r'const updated = saveLesson\(fallbackTest\);\s*setLessons\(updated\);', r'pendingBuffer.push(fallbackTest);', content)
content = content.replace("if (successCount > 0) {\n        setSuccessMsg(`Đã trích xuất thành công ${successCount} bài thi từ ${files.length} tệp!`);\n      }", "if (successCount > 0) {\n        setSuccessMsg(`Đã trích xuất thành công ${successCount} bài thi. Vui lòng duyệt và lưu vào thư viện.`);\n      }\n      if (pendingBuffer.length > 0) {\n        setPendingTests(pendingBuffer);\n      }")

with open('src/pages/TeacherDashboard.tsx', 'w') as f:
    f.write(content)
