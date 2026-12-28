# Frontend

Landing page ของ BOTNOI Voicebot (React + TypeScript + Vite)

```bash
npm install
npm run dev      # เปิด dev server
npm run build    # ตรวจ type และ build
npm run lint
```

- `src/data/content.ts` ข้อความ ลิงก์ และข้อมูลทั้งหมด (`[ ]` คือรอข้อมูลจริง)
- `src/sections/` แต่ละส่วนของหน้า เรียงตาม wireframe ใน `src/App.tsx`
- `src/components/` ชิ้นส่วนที่ใช้ซ้ำ
- `src/index.css` design ทั้งหมด สีอยู่ในตัวแปรที่ `:root` (เปลี่ยนสีแบรนด์ที่ `--accent`)
