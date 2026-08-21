import re

with open('src/pages/TeacherDashboard.tsx', 'r') as f:
    content = f.read()

# Replace the selectedLesson modal
old_modal = """      {/* Detail Modal */}
      {selectedLesson && (
        <LessonDetailModal
          lesson={selectedLesson}
          onClose={() => setSelectedLesson(null)}
          onSave={(updatedLesson) => {
            const updatedList = saveLesson(updatedLesson);
            setLessons(updatedList);
            setSelectedLesson(updatedLesson);
            setSuccessMsg(`Đã cập nhật bài thi "${updatedLesson.title}" thành công.`);
            setTimeout(() => setSuccessMsg(''), 4000);
          }}
        />
      )}"""

new_modal = """      {/* Detail Modal */}
      {selectedLesson && (
        <LessonDetailModal
          lesson={selectedLesson}
          onClose={() => setSelectedLesson(null)}
        />
      )}

      {/* Review Modal for Pending Tests */}
      {pendingTests.length > 0 && (
        <LessonDetailModal
          lesson={pendingTests[0]}
          isReviewMode={true}
          onClose={() => {
            // If they close, we can just clear it or let them close
            setPendingTests([]);
          }}
          onApprove={(test) => {
            const updatedList = saveLesson(test);
            setLessons(updatedList);
            setSuccessMsg(`Đã lưu bài thi "${test.title}" vào thư viện thành công.`);
            setTimeout(() => setSuccessMsg(''), 4000);
            
            // Move to next pending test
            setPendingTests(prev => prev.slice(1));
          }}
          onDiscard={() => {
            // Just skip this one
            setPendingTests(prev => prev.slice(1));
          }}
        />
      )}"""

content = content.replace(old_modal, new_modal)

with open('src/pages/TeacherDashboard.tsx', 'w') as f:
    f.write(content)
