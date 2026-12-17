Recipe Book V3
เปิดโฟลเดอร์ใน VS Code แล้วใช้ Live Server เปิด index.html หรือ deploy ทุกไฟล์ไปยัง GitHub Pages / Cloudflare Pages
ไม่รองรับการเปิดผ่าน file:// หากเบราว์เซอร์บล็อก fetch
เพิ่มเมนูโดยคัดลอก object จาก recipe-template.json ไปต่อท้าย array ใน recipes.json โดยใช้ id ไม่ซ้ำ แล้ว refresh
recipes.json เป็นแหล่งข้อมูลเดียว ไม่มี Import หรือ LocalStorage
ปัดช้อนเป็นครึ่งช้อน ยกเว้นปริมาณต่ำกว่า 0.5; เลือกแสดงค่าจริงได้
