import React from 'react';
import Editor from '@monaco-editor/react';

export const LANGUAGES = [
  { name: 'JavaScript', id: 63, value: 'javascript', defaultCode: 'console.log("Hello, World!");' },
  { name: 'Python', id: 71, value: 'python', defaultCode: 'print("Hello, World!")' },
  { name: 'C++', id: 54, value: 'cpp', defaultCode: '#include <iostream>\n\nint main() {\n    std::cout << "Hello, World!" << std::endl;\n    return 0;\n}' },
  { name: 'Java', id: 62, value: 'java', defaultCode: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello, World!");\n    }\n}' },
  { name: 'C', id: 50, value: 'c', defaultCode: '#include <stdio.h>\n\nint main() {\n    printf("Hello, World!\\n");\n    return 0;\n}' }
];

export default function EditorContainer({ currentLang, setCurrentLang, code, setCode, theme }) {
  const selectedLanguageObject = LANGUAGES.find(l => l.value === currentLang) || LANGUAGES[0];

  const handleLanguageChange = (e) => {
    const targetVal = e.target.value;
    setCurrentLang(targetVal);
    const targetMatch = LANGUAGES.find(l => l.value === targetVal);
    if (targetMatch) {
      setCode(targetMatch.defaultCode);
    }
  };

  return (
    <div className="flex flex-col h-full bg-[#181825] rounded-lg border border-[#313244] overflow-hidden">
      <div className="flex items-center justify-between px-4 py-2.5 bg-[#11111b] border-b border-[#313244]">
        <div className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full bg-red-500" />
          <span className="w-3 h-3 rounded-full bg-yellow-500" />
          <span className="w-3 h-3 rounded-full bg-green-500" />
          <span className="ml-2 font-semibold text-xs text-[#cdd6f4]">WORKSPACE_SOURCE</span>
        </div>
        <select
          value={currentLang}
          onChange={handleLanguageChange}
          className="bg-[#1e1e2e] text-[#cdd6f4] text-xs border border-[#45475a] rounded px-2.5 py-1 focus:outline-none focus:border-blue-500 font-mono cursor-pointer"
        >
          {LANGUAGES.map(lang => (
            <option key={lang.id} value={lang.value}>{lang.name}</option>
          ))}
        </select>
      </div>
      <div className="w-full h-[500px]">
        <Editor
          height="100%"
          language={selectedLanguageObject.value}
          theme={theme === 'dark' ? 'vs-dark' : 'light'}
          value={code}
          onChange={(val) => setCode(val || '')}
          options={{
            fontSize: 14,
            minimap: { enabled: false },
            automaticLayout: true,
            fontFamily: 'Fira Code, monospace',
            padding: { top: 12 }
          }}
        />
      </div>
    </div>
  );
}