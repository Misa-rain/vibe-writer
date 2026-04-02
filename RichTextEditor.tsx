import React from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import Link from '@tiptap/extension-link';
import Subscript from '@tiptap/extension-subscript';
import Superscript from '@tiptap/extension-superscript';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import CharacterCount from '@tiptap/extension-character-count';
import FontFamily from '@tiptap/extension-font-family';
import { TextStyle } from '@tiptap/extension-text-style';
import { Color } from '@tiptap/extension-color';
import { 
  Bold, Italic, Underline as UnderlineIcon, List, ListOrdered, 
  AlignLeft, AlignCenter, AlignRight, AlignJustify, 
  Quote, Minus, Undo, Redo, Link as LinkIcon, Unlink, 
  Subscript as SubscriptIcon, Superscript as SuperscriptIcon,
  CheckSquare, Eraser, Type, Palette, ChevronDown,
  Indent, ArrowUpDown
} from 'lucide-react';
import { cn } from '../lib/utils';
import Paragraph from '@tiptap/extension-paragraph';
import Heading from '@tiptap/extension-heading';

interface RichTextEditorProps {
  content: string;
  onChange: (content: string) => void;
  onCharacterCountChange?: (count: number) => void;
  onWordCountChange?: (count: number) => void;
  theme: 'dark' | 'light';
}

const FONTS = [
  { name: '默认', value: 'var(--font-sans)' },
  { name: '衬线', value: 'serif' },
  { name: '等宽', value: 'monospace' },
  { name: '楷体', value: 'STKaiti, KaiTi, serif' },
];

const SIZES = ['12px', '14px', '16px', '18px', '20px', '24px', '32px', '48px'];
const LINE_HEIGHTS = [
  { name: '默认', value: 'normal' },
  { name: '1.0', value: '1' },
  { name: '1.2', value: '1.2' },
  { name: '1.5', value: '1.5' },
  { name: '1.8', value: '1.8' },
  { name: '2.0', value: '2' },
  { name: '2.5', value: '2.5' },
];
const INDENTS = [
  { name: '无缩进', value: '0' },
  { name: '1字符', value: '1em' },
  { name: '2字符', value: '2em' },
  { name: '3字符', value: '3em' },
  { name: '4字符', value: '4em' },
];

const MenuBar = ({ editor, theme }: { editor: any, theme: 'dark' | 'light' }) => {
  if (!editor) {
    return null;
  }

  const addLink = () => {
    const url = window.prompt('输入链接 URL');
    if (url) {
      editor.chain().focus().extendMarkRange('link').setLink({ href: url }).run();
    }
  };

  const btnClass = (active: boolean) => cn(
    "p-1.5 rounded transition-colors flex items-center justify-center",
    active 
      ? (theme === 'dark' ? "bg-white/20 text-white" : "bg-black/10 text-black") 
      : (theme === 'dark' ? "text-white/40 hover:bg-white/10 hover:text-white" : "text-black/40 hover:bg-black/5 hover:text-black")
  );

  return (
    <div className="flex flex-wrap gap-1 mb-4 pb-4 border-b border-black/5 dark:border-white/10">
      {/* History */}
      <div className="flex items-center gap-1 pr-2 border-r border-black/5 dark:border-white/10">
        <button onClick={() => editor.chain().focus().undo().run()} disabled={!editor.can().undo()} className={btnClass(false)} title="撤销 (Undo)">
          <Undo size={16} />
        </button>
        <button onClick={() => editor.chain().focus().redo().run()} disabled={!editor.can().redo()} className={btnClass(false)} title="重做 (Redo)">
          <Redo size={16} />
        </button>
      </div>

      {/* Font & Size */}
      <div className="flex items-center gap-1 px-2 border-r border-black/5 dark:border-white/10">
        <div className="relative group">
          <select 
            onChange={(e) => editor.chain().focus().setFontFamily(e.target.value).run()}
            className="bg-transparent text-[11px] outline-none cursor-pointer opacity-60 hover:opacity-100 transition-opacity w-16 py-1"
            title="字体 (Font Family)"
            style={{ color: theme === 'dark' ? 'white' : 'black' }}
          >
            {FONTS.map(f => <option key={f.name} value={f.value} className="bg-zinc-900 text-white">{f.name}</option>)}
          </select>
        </div>
        <div className="relative group">
          <select 
            onChange={(e) => editor.chain().focus().setMark('textStyle', { fontSize: e.target.value }).run()}
            className="bg-transparent text-[11px] outline-none cursor-pointer opacity-60 hover:opacity-100 transition-opacity w-14 py-1"
            title="字号 (Font Size)"
            style={{ color: theme === 'dark' ? 'white' : 'black' }}
          >
            {SIZES.map(s => <option key={s} value={s} className="bg-zinc-900 text-white">{s}</option>)}
          </select>
        </div>
      </div>

      {/* Line Height & Indent */}
      <div className="flex items-center gap-1 px-2 border-r border-black/5 dark:border-white/10">
        <div className="flex items-center gap-1">
          <ArrowUpDown size={14} className={theme === 'dark' ? "text-white/40" : "text-black/40"} />
          <select 
            value={editor.getAttributes('paragraph').lineHeight || editor.getAttributes('heading').lineHeight || 'normal'}
            onChange={(e) => {
              const value = e.target.value;
              editor.chain().focus().updateAttributes('paragraph', { lineHeight: value }).updateAttributes('heading', { lineHeight: value }).run();
            }}
            className="bg-transparent text-[11px] outline-none cursor-pointer opacity-60 hover:opacity-100 transition-opacity w-14 py-1"
            title="行间距 (Line Height)"
            style={{ color: theme === 'dark' ? 'white' : 'black' }}
          >
            {LINE_HEIGHTS.map(lh => <option key={lh.name} value={lh.value} className="bg-zinc-900 text-white">{lh.name}</option>)}
          </select>
        </div>
        <div className="flex items-center gap-1 ml-1">
          <Indent size={14} className={theme === 'dark' ? "text-white/40" : "text-black/40"} />
          <select 
            value={editor.getAttributes('paragraph').textIndent || '0'}
            onChange={(e) => {
              const value = e.target.value;
              editor.chain().focus().updateAttributes('paragraph', { textIndent: value }).run();
            }}
            className="bg-transparent text-[11px] outline-none cursor-pointer opacity-60 hover:opacity-100 transition-opacity w-16 py-1"
            title="首行缩进 (First Line Indent)"
            style={{ color: theme === 'dark' ? 'white' : 'black' }}
          >
            {INDENTS.map(indent => <option key={indent.name} value={indent.value} className="bg-zinc-900 text-white">{indent.name}</option>)}
          </select>
        </div>
      </div>

      {/* Color Picker */}
      <div className="flex items-center gap-1 px-2 border-r border-black/5 dark:border-white/10">
        <div className="relative flex items-center gap-1">
          <input 
            type="color" 
            onInput={(e) => editor.chain().focus().setColor((e.target as HTMLInputElement).value).run()}
            className="w-6 h-6 p-0 border-none bg-transparent cursor-pointer"
            title="文字颜色 (Text Color)"
          />
          <Palette size={14} className={theme === 'dark' ? "text-white/40" : "text-black/40"} />
        </div>
      </div>

      {/* Basic Marks */}
      <div className="flex items-center gap-1 px-2 border-r border-black/5 dark:border-white/10">
        <button onClick={() => editor.chain().focus().toggleBold().run()} className={btnClass(editor.isActive('bold'))} title="加粗 (Bold)">
          <Bold size={16} />
        </button>
        <button onClick={() => editor.chain().focus().toggleItalic().run()} className={btnClass(editor.isActive('italic'))} title="斜体 (Italic)">
          <Italic size={16} />
        </button>
        <button onClick={() => editor.chain().focus().toggleUnderline().run()} className={btnClass(editor.isActive('underline'))} title="下划线 (Underline)">
          <UnderlineIcon size={16} />
        </button>
        <button onClick={() => editor.chain().focus().toggleSubscript().run()} className={btnClass(editor.isActive('subscript'))} title="下标 (Subscript)">
          <SubscriptIcon size={16} />
        </button>
        <button onClick={() => editor.chain().focus().toggleSuperscript().run()} className={btnClass(editor.isActive('superscript'))} title="上标 (Superscript)">
          <SuperscriptIcon size={16} />
        </button>
      </div>

      {/* Alignment */}
      <div className="flex items-center gap-1 px-2 border-r border-black/5 dark:border-white/10">
        <button onClick={() => editor.chain().focus().setTextAlign('left').run()} className={btnClass(editor.isActive({ textAlign: 'left' }))} title="左对齐 (Align Left)">
          <AlignLeft size={16} />
        </button>
        <button onClick={() => editor.chain().focus().setTextAlign('center').run()} className={btnClass(editor.isActive({ textAlign: 'center' }))} title="居中对齐 (Align Center)">
          <AlignCenter size={16} />
        </button>
        <button onClick={() => editor.chain().focus().setTextAlign('right').run()} className={btnClass(editor.isActive({ textAlign: 'right' }))} title="右对齐 (Align Right)">
          <AlignRight size={16} />
        </button>
        <button onClick={() => editor.chain().focus().setTextAlign('justify').run()} className={btnClass(editor.isActive({ textAlign: 'justify' }))} title="两端对齐 (Align Justify)">
          <AlignJustify size={16} />
        </button>
      </div>

      {/* Lists */}
      <div className="flex items-center gap-1 px-2 border-r border-black/5 dark:border-white/10">
        <button onClick={() => editor.chain().focus().toggleBulletList().run()} className={btnClass(editor.isActive('bulletList'))} title="无序列表 (Bullet List)">
          <List size={16} />
        </button>
        <button onClick={() => editor.chain().focus().toggleOrderedList().run()} className={btnClass(editor.isActive('orderedList'))} title="有序列表 (Ordered List)">
          <ListOrdered size={16} />
        </button>
        <button onClick={() => editor.chain().focus().toggleTaskList().run()} className={btnClass(editor.isActive('taskList'))} title="任务列表 (Task List)">
          <CheckSquare size={16} />
        </button>
      </div>

      {/* Insertions */}
      <div className="flex items-center gap-1 px-2 border-r border-black/5 dark:border-white/10">
        <button onClick={() => editor.chain().focus().toggleBlockquote().run()} className={btnClass(editor.isActive('blockquote'))} title="引用 (Blockquote)">
          <Quote size={16} />
        </button>
        <button onClick={() => editor.chain().focus().setHorizontalRule().run()} className={btnClass(false)} title="分割线 (Horizontal Rule)">
          <Minus size={16} />
        </button>
      </div>

      {/* Links */}
      <div className="flex items-center gap-1 px-2 border-r border-black/5 dark:border-white/10">
        <button onClick={addLink} className={btnClass(editor.isActive('link'))} title="添加链接 (Add Link)">
          <LinkIcon size={16} />
        </button>
        <button onClick={() => editor.chain().focus().unsetLink().run()} disabled={!editor.isActive('link')} className={btnClass(false)} title="取消链接 (Unlink)">
          <Unlink size={16} />
        </button>
      </div>

      {/* Clear Formatting */}
      <div className="flex items-center gap-1 pl-2">
        <button onClick={() => editor.chain().focus().unsetAllMarks().run()} className={btnClass(false)} title="清除格式 (Clear Formatting)">
          <Eraser size={16} />
        </button>
        <button onClick={() => editor.chain().focus().clearNodes().run()} className={btnClass(false)} title="重置节点 (Clear Nodes)">
          <Type size={16} />
        </button>
      </div>
    </div>
  );
};

export const RichTextEditor: React.FC<RichTextEditorProps> = ({ 
  content, 
  onChange, 
  onCharacterCountChange,
  onWordCountChange,
  theme
}) => {
  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        paragraph: false,
        heading: false,
      }),
      Paragraph.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            lineHeight: {
              default: null,
              parseHTML: element => element.style.lineHeight,
              renderHTML: attributes => {
                if (!attributes.lineHeight) {
                  return {}
                }
                return {
                  style: `line-height: ${attributes.lineHeight}`,
                }
              },
            },
            textIndent: {
              default: null,
              parseHTML: element => element.style.textIndent,
              renderHTML: attributes => {
                if (!attributes.textIndent) {
                  return {}
                }
                return {
                  style: `text-indent: ${attributes.textIndent}`,
                }
              },
            },
          }
        },
      }),
      Heading.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            lineHeight: {
              default: null,
              parseHTML: element => element.style.lineHeight,
              renderHTML: attributes => {
                if (!attributes.lineHeight) {
                  return {}
                }
                return {
                  style: `line-height: ${attributes.lineHeight}`,
                }
              },
            },
          }
        },
      }),
      Underline,
      TextAlign.configure({
        types: ['heading', 'paragraph'],
      }),
      Link.configure({
        openOnClick: false,
      }),
      Subscript,
      Superscript,
      TaskList,
      TaskItem.configure({
        nested: true,
      }),
      CharacterCount,
      TextStyle.extend({
        addAttributes() {
          return {
            ...this.parent?.(),
            fontSize: {
              default: null,
              parseHTML: element => element.style.fontSize,
              renderHTML: attributes => {
                if (!attributes.fontSize) {
                  return {}
                }
                return {
                  style: `font-size: ${attributes.fontSize}`,
                }
              },
            },
          }
        },
      }),
      FontFamily,
      Color,
    ],
    content: content,
    onUpdate: ({ editor }) => {
      onChange(editor.getHTML());
      onCharacterCountChange?.(editor.storage.characterCount.characters());
      onWordCountChange?.(editor.storage.characterCount.words());
    },
    editorProps: {
      attributes: {
        class: 'prose prose-sm sm:prose lg:prose-lg xl:prose-2xl focus:outline-none max-w-none h-full',
      },
    },
  });

  return (
    <div className="rich-text-editor relative group h-full flex flex-col">
      <MenuBar editor={editor} theme={theme} />
      <div className="flex-1 overflow-y-auto hide-scrollbar pb-4 pr-4 border-r border-b border-transparent hover:border-black/5 dark:hover:border-white/10 transition-colors">
        <EditorContent editor={editor} />
      </div>
    </div>
  );
};

