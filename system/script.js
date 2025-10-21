document.addEventListener('DOMContentLoaded', () => {

    // --- ส่วนที่ 1: การคำนวณราคา (เหมือนเดิม) ---
    const calculateBtn = document.getElementById('calculateBtn');
    const totalPriceSpan = document.getElementById('totalPrice');

    calculateBtn.addEventListener('click', () => {
        let total = 0;
        const checkedItems = document.querySelectorAll('input[name="item"]:checked');
        checkedItems.forEach(item => {
            total += parseInt(item.value);
        });
        totalPriceSpan.textContent = total;
        
        // (เพิ่ม) ใส่ราคาที่คำนวณได้ลงในฟอร์มให้อัตโนมัติ
        document.getElementById('total').value = total;
    });

    // --- ส่วนที่ 2: การจัดการคิว (localStorage) ---
    
    const bookingForm = document.getElementById('bookingForm');
    const bookingListContainer = document.getElementById('bookingListContainer');
    const STORAGE_KEY = 'coffeeShopBookings'; // ชื่อที่เก็บของใน localStorage

    // --- ฟังก์ชันหลัก ---

    // 1. ฟังก์ชัน: ดึงข้อมูลทั้งหมดจาก localStorage
    function getBookings() {
        const data = localStorage.getItem(STORAGE_KEY);
        // ถ้ามีข้อมูล ให้แปลงจาก String เป็น Array, ถ้าไม่มี ให้คืนค่า Array ว่าง
        return data ? JSON.parse(data) : [];
    }

    // 2. ฟังก์ชัน: บันทึกข้อมูล (Array) ลง localStorage
    function saveBookings(bookings) {
        // แปลง Array เป็น String ก่อนบันทึก
        localStorage.setItem(STORAGE_KEY, JSON.stringify(bookings));
    }

    // 3. ฟังก์ชัน: แสดงผลคิวทั้งหมดลงในหน้าเว็บ
    function displayBookings() {
        // 3.1 ดึงข้อมูลทั้งหมด
        const bookings = getBookings();
        
        // 3.2 [สำคัญ] เรียงลำดับตาม "วัน" และ "เวลา"
        bookings.sort((a, b) => {
            // รวม "วัน" และ "เวลา" เป็นข้อความเดียวเพื่อเปรียบเทียบ
            // เช่น "2025-10-21T09:30"
            const dateTimeA = `${a.date}T${a.time}`;
            const dateTimeB = `${b.date}T${b.time}`;
            
            // localeCompare จะเปรียบเทียบข้อความ และเรียงลำดับได้ถูกต้อง
            return dateTimeA.localeCompare(dateTimeB);
        });

        // 3.3 ล้างหน้าจอเก่า
        bookingListContainer.innerHTML = '';

        // 3.4 ตรวจสอบว่ามีคิวไหม
        if (bookings.length === 0) {
            bookingListContainer.innerHTML = '<p>ยังไม่มีรายการคิวที่บันทึกไว้</p>';
            return;
        }

        // 3.5 วนลูปสร้างการ์ดคิว
        bookings.forEach((booking, index) => {
            const card = document.createElement('div');
            card.className = 'booking-card';
            
            // เราใช้ 'index' ของ Array เป็น ID ในการลบ
            // (เพิ่ม) จัดรูปแบบวันที่จาก "YYYY-MM-DD" เป็น "DD/MM/YYYY"
            const [year, month, day] = booking.date.split('-');
            const formattedDate = `${day}/${month}/${year}`;

            card.innerHTML = `
                <h3>วันที่: ${formattedDate} (เวลา ${booking.time} น.)</h3>
                <p><strong>ชื่อ:</strong> ${booking.name}</p>
...
                <p><strong>เบอร์โทร:</strong> ${booking.phone}</p>
                <p><strong>ยอดรวม:</strong> ${booking.total} บาท</p>
                <button class="complete-btn" data-index="${index}">เสร็จสิ้น (ลบคิว)</button>
            `;
            
            bookingListContainer.appendChild(card);
        });

        // 3.6 เพิ่มตัวดักฟัง (Event Listener) ให้กับปุ่ม "เสร็จสิ้น"
        addDeleteButtonListeners();
    }

    // 4. ฟังก์ชัน: เมื่อฟอร์ม "บันทึกคิว" ถูกกด
    bookingForm.addEventListener('submit', (event) => {
        event.preventDefault(); // หยุดการรีเฟรชหน้า

        // ดึงข้อมูลจากฟอร์ม
        
        // 1. ดึงค่า ชั่วโมง และ นาที
        let hour = document.getElementById('time_hour').value;
        let minute = document.getElementById('time_minute').value;

        // 2. [สำคัญ] แปลงให้เป็นเลข 2 หลักเสมอ
        // เช่น ถ้ากรอก 9 ให้เป็น 09, ถ้ากรอก 5 ให้เป็น 05
        // เพื่อให้การ "เรียงลำดับ" (Sort) ทำงานถูกต้อง
        const formattedHour = hour.padStart(2, '0');
        const formattedMinute = minute.padStart(2, '0');
        
        // 3. รวมร่างเป็น "HH:MM"
        const formattedTime = `${formattedHour}:${formattedMinute}`;

        const newBooking = {
            name: document.getElementById('name').value,
            phone: document.getElementById('phone').value,
            date: document.getElementById('date').value,
            time: formattedTime, // 4. ใช้ค่าใหม่ที่ผ่านการฟอร์แมตแล้ว
            total: document.getElementById('total').value
        };

        // ดึงคิวเก่าทั้งหมด
        const bookings = getBookings();
        
        // เพิ่มคิวใหม่เข้าไป
        bookings.push(newBooking);
        
        // บันทึกคิว (ที่รวมอันใหม่แล้ว) ลง localStorage
        saveBookings(bookings);

        // ล้างฟอร์ม
        bookingForm.reset();
        totalPriceSpan.textContent = '0'; // รีเซ็ตราคาที่คำนวณ

        // แจ้งเตือน และแสดงผลคิวใหม่
        alert('บันทึกคิวเรียบร้อย!');
        displayBookings(); // อัปเดตหน้าจอ
    });

    // 5. ฟังก์ชัน: เพิ่มตัวดักฟังให้ปุ่ม "เสร็จสิ้น"
    function addDeleteButtonListeners() {
        const buttons = document.querySelectorAll('.complete-btn');
        buttons.forEach(button => {
            button.addEventListener('click', (event) => {
                // ดึง index (ลำดับที่) ของคิวที่ต้องการลบ
                const indexToDelete = parseInt(event.target.getAttribute('data-index'));
                
                // ขอยืนยันก่อนลบ
                if (confirm('คุณต้องการลบคิวนี้ (เสร็จสิ้น) ใช่หรือไม่?')) {
                    deleteBooking(indexToDelete);
                }
            });
        });
    }

    // 6. ฟังก์ชัน: ลบคิว
    function deleteBooking(index) {
        const bookings = getBookings(); // ดึงมาทั้งหมด
        bookings.splice(index, 1); // ลบอันที่เลือก (1 คือลบ 1 รายการ)
        saveBookings(bookings); // บันทึกทับของเดิม
        displayBookings(); // อัปเดตหน้าจอ
    }


    // --- คำสั่งแรกสุดเมื่อเปิดหน้าเว็บ ---
    // ให้แสดงผลคิวที่เคยบันทึกไว้ทันที
    displayBookings();
});