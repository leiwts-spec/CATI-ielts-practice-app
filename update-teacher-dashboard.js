const fs = require('fs');

let content = fs.readFileSync('src/pages/TeacherDashboard.tsx', 'utf8');

// We need to change how lessons are saved. Instead of saveLesson, push to a temporary array, then setPendingTests

content = content.replace(/updated = saveLesson\(extractedTest\);\n\s*totalQ \+= extractedTest\.totalQuestions;\n\s*if \(idx === 0\) \{\n\s*setSelectedLesson\(extractedTest\);\n\s*\}/g, 'totalQ += extractedTest.totalQuestions;\n          updated.push(extractedTest);');

content = content.replace(/let updated = \[\.\.\.lessons\];/g, 'let updated: ExtractedTest[] = [];');
content = content.replace(/setLessons\(updated\);\n\s*setImportUrl\(''\);\n\s*setSuccessMsg\(`Đã trích xuất thành công \$\{result\.tests\.length\} bài thi từ URL! \(Tổng cộng \$\{totalQ\} câu hỏi\)`\);/g, 'setPendingTests(updated);\n        setImportUrl(\'\');\n        setSuccessMsg(`Đã trích xuất xong ${result.tests.length} bài thi. Vui lòng duyệt và lưu vào thư viện.`);');

// In handleFileUpload
content = content.replace(/const updated = saveLesson\(extractedTest\);\n\s*setLessons\(updated\);\n\s*if \(files\.length === 1 && testIdx === 0\) \{\n\s*setSelectedLesson\(extractedTest\);\n\s*\}/g, 'pendingBuffer.push(extractedTest);');

content = content.replace(/let successCount = 0;/g, 'let successCount = 0;\n    let pendingBuffer: ExtractedTest[] = [];');

content = content.replace(/const updated = saveLesson\(fallbackTest\);\n\s*setLessons\(updated\);/g, 'pendingBuffer.push(fallbackTest);');

content = content.replace(/if \(successCount > 0\) \{\n\s*setSuccessMsg\(`Đã trích xuất thành công \$\{successCount\} bài thi từ \$\{files\.length\} tệp!`\);\n\s*\}/g, 'if (successCount > 0) {\n        setSuccessMsg(`Đã trích xuất thành công ${successCount} bài thi. Vui lòng duyệt và lưu vào thư viện.`);\n      }\n      if (pendingBuffer.length > 0) {\n        setPendingTests(pendingBuffer);\n      }');


fs.writeFileSync('src/pages/TeacherDashboard.tsx', content, 'utf8');
