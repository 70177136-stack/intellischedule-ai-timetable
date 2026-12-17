# 📖 IntelliSchedule AI — User Guide & Viva Notes

**Live Public Link:** https://70177136-stack.github.io/intellischedule-ai-timetable/  
**GitHub Repo:** https://github.com/70177136-stack/intellischedule-ai-timetable  

---

## Part 1: Is Tool Ko Kaise Use Karein (Step-by-Step Practical Notes)

### Scenario A: Future Mein Poora Naya Semester (e.g., Spring 2027) Scratch Se Banana
1. **Purani Sheet Khali Karein:**  
   Top bar par **🧹 New Blank Semester** button dabayein. Is se pichhle semester ki saari classes clear ho jayengi (Rooms/Labs list safe rahegi).
2. **Naye Rooms / Labs Add Karein (Agar Zaroorat Ho):**  
   **👨‍🏫 Faculty, Rooms & Free Slots** tab kholein → neeche **🏛️ Department Room & Lab Manager** mein room ka naam aur type (`Lecture Room` / `IT Lab` / `Hardware Lab`) likh kar **+ Add Room** dabayein.
3. **Poore Department Ke Sections Ek Saath Banayein:**  
   **🚀 Full Dept Generator** tab kholein:
   - **Tareeqa 1 (Quick Queue):** Degree (`BSRAI` / `BSES`), Semester (`1st`–`7th`), aur Sections (`Sec A, Sec B, Sec C`) likh kar **+ Add to Queue** dabayein. (Ya **⚡ Load Sample Dept (12 Sections)** se 1 click mein test karein).
   - **Tareeqa 2 (Excel / CSV Upload):** Excel mein sheet banayein aur `.csv` save kar ke **Upload .CSV** se upload karein:
     ```csv
     Degree,Semester,Section,Course,Teacher,RoomType,Slots,PerWeek
     BSRAI,1st,Sec A,ICT and Programming,Ms. Samawal Razi,lecture,3,1
     BSRAI,1st,Sec A,ICT and Programming (Lab),Ms. Samawal Razi,itlab,5,1
     ```
     - `RoomType`: `lecture`, `itlab`, `hwlab`, ya `online`
     - `Slots`: `2` = 1.0 hr, `3` = 1.5 hr, `4` = 2.0 hr, `5` = 2.5 hr lab, `6` = 3.0 hr lab
     - `PerWeek`: hafte mein kitni classes (`1`, `2`, ya `3`)
4. **AI Run Karein:**  
   **🚀 Generate Entire Department Timetable** par click karein. AI 1 second ke andar sab sections ko `08:00–18:00` aur Friday Jummah Break (`13:00–14:00`) bachate hue `0` clashes ke saath schedule kar dega.
5. **Save & Share Karein:**  
   - **💾 Save (.json):** Poora timetable ek `.json` file mein save kar lein (baad mein **📂 Load (.json)** se kisi bhi laptop par khol sakte hain).
   - **⬇ Dept CSV:** Poore department ka master CSV download karein (Excel mein kholne ke liye).

---

### Scenario B: Sirf Ek Naya Section Add Karna (Existing Semester Mein)
1. **✨ AI Section Builder** tab par jayein.
2. Degree, Semester, aur Section (e.g. `1st BSRAI Sec E`) select karein.
3. **📥 Auto-Load Degree Curriculum** dabayein (courses & labs khud load ho jayenge; aap teacher ya duration edit bhi kar sakte hain).
4. **🤖 Generate Conflict-Free Timetable with AI** click karein.

---

### Scenario C: Students & Teachers Ke Liye Timetable Nikalna
- **🎓 Student Section View:** Koi bhi section select karein aur **🖨️ Print Schedule**, **⬇ CSV**, ya **📅 .ICS** (Google/Phone Calendar) download karein.
- **Make-up / Extra Class:** Student Section View mein **+ AI Add Class to Section** dabayein — AI khud best clash-free time aur khali room suggest karega.
- **🏛️ Master Room Grid:** Official PDF timetable jaisa poora Room × Time (`08:00–18:00`) matrix dekhein.

---

## Part 2: Sir Awais Ke Liye Viva / AI Model Explanation Notes

1. **Problem Statement:**  
   University Course Timetabling Problem (**UCTP**) — ek NP-Hard combinatorial constraint optimization problem jisme `7 days × 20 half-hour slots (08:00–18:00) × 26+ rooms/labs` par classes assign karni hoti hain.
2. **Hard Constraints (Strictly Enforced = 0 Violations):**
   - **No Room Clash:** Ek physical room/lab mein ek waqt par sirf ek class.
   - **No Teacher Clash:** Ek teacher ek waqt par do jagah class nahi le sakta.
   - **No Student Section Clash:** Ek section (including combined sections) ki 2 classes overlap nahi ho saktin.
   - **Operating Hours:** Strictly `08:00 AM – 06:00 PM` (`18:00`).
   - **Friday Jummah Break:** `13:00 – 14:00` department-wide protected.
   - **Room Type Matching:** IT labs IT lab mein aur Hardware labs Hardware lab mein.
3. **AI Algorithm (Two-Stage Hybrid Solver):**
   - **Stage 1 — Constraint Satisfaction Problem (CSP) with MRV + LCV:**  
     Har course/lab ke liye valid `(Day, Time, Room)` domain count hota hai. **Minimum Remaining Values (MRV)** sab se constrained tasks (labs & busy teachers) ko pehle place karta hai, aur **Least Constraining Value (LCV)** lowest-cost slot select karta hai.
   - **Stage 2 — Simulated Annealing (SA):**  
     Initial valid timetable milne ke baad SA temperature cooling (`T -> T_min`) ke sath valid swaps test karta hai taake **Schedule Fitness %** barhe (student idle gaps kam hon, weekly load balance rahe, aur morning/midday slots prefer hon).
