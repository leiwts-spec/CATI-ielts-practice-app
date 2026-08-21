import re

with open('src/App.tsx', 'r') as f:
    content = f.read()

import_dict = "import { DictionaryWidget } from './components/DictionaryWidget';"
content = content.replace("import { DashboardLayout } from './components/DashboardLayout';", "import { DashboardLayout } from './components/DashboardLayout';\n" + import_dict)

content = content.replace("<BrowserRouter>", "<BrowserRouter>\n      <DictionaryWidget />")

with open('src/App.tsx', 'w') as f:
    f.write(content)
