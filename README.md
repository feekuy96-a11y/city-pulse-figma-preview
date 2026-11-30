# City Pulse · Figma Design Code Layer

ต้นแบบโต้ตอบภาษาไทยสำหรับสำรวจงานออกแบบหน้าแผนที่ โดยอ้างอิงองค์ประกอบ City Pulse ที่ตรวจแล้ว เช่น แผนที่เต็มจอ แถบรายการลอยด้านซ้ายบนเดสก์ท็อป เมนูล่างบนจอเล็ก ตัวเลือกสถานะการจราจร แผงชั้นข้อมูล โทนสว่าง/มืด และป๊อปอัปบนแผนที่

**ข้อมูลจำลองทั้งหมด ไม่ใช่สถานการณ์ทางหลวงล่าสุด และห้ามใช้วางแผนการเดินทาง** แนวถนนและตำแหน่งเป็น SVG วาดใหม่เพื่อการสาธิต; หมายเลขทางหลวงใช้เป็นตัวอย่าง ส่วนชื่อพื้นที่ จุด A/B ระยะ พิกัดผัง และภาพประกอบเป็น fixture ของต้นแบบ ไม่มีไทล์ ภาพ ข้อมูลพิกัด หรือข้อมูลพื้นที่จริงจากระบบต้นทาง ไม่มีบัญชีผู้ใช้ เซสชัน ธงแอดมิน หรือข้อมูลจากฐานข้อมูล

## Run and build

1. Use Node.js 20 or later. This prototype has no npm dependencies.
2. `npm ci`
3. `npm start` to serve the entry point, or `npm run build` to create the static `dist/` folder.
4. `npm run start -- --dist` serves the built output. `PORT` or `--port` can override the default 4173.
5. `npm test` runs the static build and a syntax check.

## Try the main flow

Tap a red flood marker → **ดูเส้นทางเลี่ยง** → **ดูตำแหน่งบนแผนที่** → tap **A** and choose **A → B**; close the detail and the endpoint popup, then do the same for **B → A**. **ออกจากโฟกัส** restores the original flood detail. Tap ทล. 4355 for the no-photo/no-detour fallback. Search, traffic filter, route layers, zoom, and theme use fixture data.

Buttons that resemble external navigation, location or sharing only show an in-app demo message. None contact a real service. The app's content security policy prohibits data connections and form submissions.

## Import into Figma Design

See the official [Figma Design Code layers guide](https://help.figma.com/hc/en-us/articles/44193259600535-Code-layers-in-Figma-Design) and [Git repository requirements](https://help.figma.com/hc/en-us/articles/44220165255063-Use-Git-with-Figma-Make-and-code-layers). Use a separate authorized repository for the source folder, or the Code tool's local folder upload. Code Layer import and Git authorization are separate steps from building locally. Only share with intended Figma file editors; they can inspect source. If matching one current screen exactly is more important than retaining interactive flows, Figma's webpage capture is a separate option; verify what it preserves before relying on it.

## Scope

This is a frontend-only recreation, not a clone of the preview source or a production release. It leaves out external maps, live GIS/Supabase, precise geography/real photos, weather, SOS/contact, staff/admin/account flows, notifications, and data updates. Map/popup interaction and themes are intentionally representative rather than pixel-identical.
