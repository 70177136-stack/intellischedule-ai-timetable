// ============================================================================
// Department of Intelligent Systems — Fall 2026 (Version 1.9, w.e.f 30-11-2026)
// Official Rooms, Time Grid (08:00 - 18:00), Curricula & Baseline Timetable
// ============================================================================

window.DEPT_DATA = (() => {
  const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];

  // 20 slots of 30 minutes each: 08:00 AM to 06:00 PM (18:00)
  const SLOTS = [
    "08:00-08:30", "08:30-09:00", "09:00-09:30", "09:30-10:00",
    "10:00-10:30", "10:30-11:00", "11:00-11:30", "11:30-12:00",
    "12:00-12:30", "12:30-13:00", "13:00-13:30", "13:30-14:00",
    "14:00-14:30", "14:30-15:00", "15:00-15:30", "15:30-16:00",
    "16:00-16:30", "16:30-17:00", "17:00-17:30", "17:30-18:00"
  ];

  // Friday Jummah break slots: 13:00-13:30 (10) & 13:30-14:00 (11)
  const JUMMAH_SLOTS = [10, 11];

  const ROOMS = [
    { id: "ITC-303", name: "ITC-303", type: "lecture", capacity: 60 },
    { id: "E2-303", name: "E2-303", type: "lecture", capacity: 60 },
    { id: "E2-304", name: "E2-304", type: "lecture", capacity: 60 },
    { id: "E2-315", name: "E2-315", type: "lecture", capacity: 60 },
    { id: "E2-321", name: "E2-321", type: "lecture", capacity: 60 },
    { id: "E2-425", name: "E2-425", type: "lecture", capacity: 60 },
    { id: "ITC-514", name: "ITC-514", type: "lecture", capacity: 60 },
    { id: "E2-504", name: "E2-504", type: "lecture", capacity: 60 },
    { id: "E2-505", name: "E2-505", type: "lecture", capacity: 55 },
    { id: "Conference Room E2-3rd", name: "Conference Room E2-3rd", type: "lecture", capacity: 45 },
    { id: "Lab E2-209", name: "Lab E2-209", type: "lecture", capacity: 55 },
    { id: "ITLAB E1-205", name: "ITLAB E1-205", type: "itlab", capacity: 50 },
    { id: "ITLAB E1-206", name: "ITLAB E1-206", type: "itlab", capacity: 50 },
    { id: "ITLAB E1-307", name: "ITLAB E1-307", type: "itlab", capacity: 50 },
    { id: "ITLAB E2-502", name: "ITLAB E2-502", type: "itlab", capacity: 50 },
    { id: "ITLAB E2-504", name: "ITLAB E2-504", type: "itlab", capacity: 50 },
    { id: "ITLAB E2-507", name: "ITLAB E2-507", type: "itlab", capacity: 50 },
    { id: "AI Computing LAB 502 Shahida Hall", name: "AI Computing LAB 502 Shahida Hall", type: "itlab", capacity: 55 },
    { id: "Electro & Communi LAB E1-105", name: "Electro & Communi LAB E1-105", type: "hwlab", capacity: 45 },
    { id: "Project LAB E1-404", name: "Project LAB E1-404", type: "hwlab", capacity: 45 },
    { id: "Electro and Embedded Lab E1-401", name: "Electro and Embedded Lab E1-401", type: "hwlab", capacity: 45 },
    { id: "Machine LAB E1-104", name: "Machine LAB E1-104", type: "hwlab", capacity: 45 },
    { id: "Mechanics LAB E2-110", name: "Mechanics LAB E2-110", type: "hwlab", capacity: 45 },
    { id: "Electrical Circuits Lab E1-107", name: "Electrical Circuits Lab E1-107", type: "hwlab", capacity: 45 },
    { id: "Embedded Systems LAB E1-106", name: "Embedded Systems LAB E1-106", type: "hwlab", capacity: 45 },
    { id: "Online (Zoom)", name: "Online (Zoom)", type: "online", capacity: 250 }
  ];

  // Degree curriculum templates so adding any new section auto-populates realistic courses & labs
  const CURRICULUM_TEMPLATES = {
    "BSRAI|1st": [
      { course: "ICT and Programming", teacher: "Ms. Samawal Razi", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "ICT and Programming (Lab)", teacher: "Ms. Samawal Razi", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Linear Circuit and Network Analysis", teacher: "Hafiz Abubaker Shakoor", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Linear Circuit and Network Analysis (Lab)", teacher: "Mr. Abaid ur Rehman", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Calculus and Analytical Geometry", teacher: "Ms. Nighat Batool", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "English Language Proficiency", teacher: "Ms. Mamoona Sarwar", roomType: "lecture", slots: 2, sessionsPerWeek: 2 }
    ],
    "BSRAI|2nd": [
      { course: "Programming Fundamentals", teacher: "Ms. Samawal Razi", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Programming Fundamentals (Lab)", teacher: "Ms. Samawal Razi", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Digital Electronics", teacher: "Dr. Adeel Saleem", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Digital Electronics (Lab)", teacher: "Mr. Saqib Khalid", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Engineering Mechanics", teacher: "Mr. Muhammad Usman", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Engineering Mechanics (Lab)", teacher: "Ms. Hamna Saleem", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Linear Algebra and Differential Equations", teacher: "Mr. Khalid Arif", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Functional English", teacher: "Ms. Ammara Afzaal", roomType: "lecture", slots: 2, sessionsPerWeek: 2 },
      { course: "Computer Aided Design (Lab)", teacher: "Hafiz Waqas Khalid", roomType: "itlab", slots: 5, sessionsPerWeek: 1 }
    ],
    "BSRAI|3rd": [
      { course: "Object Oriented Design", teacher: "Mr. Shahid Khan", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Object Oriented Design (Lab)", teacher: "Mr. Shahid Khan", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Vector and Tensor Analysis", teacher: "Dr. Zafar Iqbal", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Electronic Devices and Circuits", teacher: "Col. Salamat Ullah", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Electronic Devices and Circuits (Lab)", teacher: "Mr. Muhammad Muti Ur Rauf", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Modeling of Dynamic Systems", teacher: "Mr. Hamid Iftikhar", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Academic and Business Writing", teacher: "Ms. Hamna Naveed", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Numerical Computing with Python", teacher: "Mr. Asim Maqsood", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Numerical Computing with Python (Lab)", teacher: "Mr. Asim Maqsood", roomType: "itlab", slots: 5, sessionsPerWeek: 1 }
    ],
    "BSRAI|4th": [
      { course: "Introduction to Robotics", teacher: "Mr. Inzimam Ul Haq", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Robotic Sensors & Actuators", teacher: "Mr. Inzimam Ul Haq", roomType: "lecture", slots: 2, sessionsPerWeek: 1 },
      { course: "Robotic Sensors & Actuators (Lab)", teacher: "Mr. Inzimam Ul Haq", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Power Electronics", teacher: "Dr. Ghulam Shabbir", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Power Electronics (Lab)", teacher: "Dr. Ghulam Shabbir", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Exploratory Data Analysis", teacher: "Mr. Ali Hassan Sherazi", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Linux Fundamentals (Lab)", teacher: "Ms. Umaira Ahmad Sial", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Entrepreneurship", teacher: "Mr. Ahmad Atta", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Civics and Community Engagement", teacher: "Ms. Aiman Mujeeb", roomType: "lecture", slots: 3, sessionsPerWeek: 1 }
    ],
    "BSRAI|5th": [
      { course: "Introduction of Artificial Intelligence", teacher: "Dr. Muhammad Awais", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Introduction of Artificial Intelligence (Lab)", teacher: "Mr. Atteq Ur Rehman", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Robotic Elements Design", teacher: "Mr. Nouman Liaqat", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Robotic Elements Design (Lab)", teacher: "Mr. Nouman Liaqat", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Embedded Software Systems (Lab)", teacher: "Mr. Layeq Ali", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "ROS and Robot Programming (Lab)", teacher: "Dr. Muhammad Kazim", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Materials and Manufacturing Methods", teacher: "Hafiz Waqas Khalid", roomType: "lecture", slots: 3, sessionsPerWeek: 2 }
    ],
    "BSES|1st": [
      { course: "ICT and Prompt Engineering", teacher: "Samawal Razi", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "ICT and Prompt Engineering (Lab)", teacher: "Samawal Razi", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Linear Circuit and Network Analysis", teacher: "Faheem Ur Rehman", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Linear Circuit and Network Analysis (Lab)", teacher: "Faheem Ur Rehman", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Calculus and Analytical Geometry", teacher: "Dr. Muhammad Rafaqat", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "English Composition and Comprehension", teacher: "Ms. Asia Khan", roomType: "lecture", slots: 2, sessionsPerWeek: 2 }
    ],
    "BSES|2nd": [
      { course: "Programming Fundamentals", teacher: "Mr. Imran Siddiq", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Programming Fundamentals (Lab)", teacher: "Mr. Imran Siddiq", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Digital Logic Design", teacher: "Ms. Ayesha Awan", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Digital Logic Design (Lab)", teacher: "Ms. Ayesha Awan", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Linear Algebra and Differential Equations", teacher: "Mr. Khalid Arif", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Functional English", teacher: "Ms. Ammara Afzaal", roomType: "lecture", slots: 2, sessionsPerWeek: 2 },
      { course: "Civics and Community Engagement", teacher: "Ms. Iqra Yousaf", roomType: "lecture", slots: 3, sessionsPerWeek: 1 }
    ],
    "BSES|3rd": [
      { course: "Object Oriented Design", teacher: "Mr. Muhammad Usman Hanif", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Object Oriented Design (Lab)", teacher: "Ms. Umaira Ahmad Sial", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Digital System Design", teacher: "Mr. Bilal Saqib", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Digital System Design (Lab)", teacher: "Mr. Bilal Saqib", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Electronic Devices and Applications", teacher: "Ms. Kinzah Noor", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Electronic Devices and Applications (Lab)", teacher: "Mr. Abaid ur Rehman", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Software Architecture", teacher: "Mr. Sikandar Hayat", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Introduction to Embedded Systems (Lab)", teacher: "Dr. Tahir Akram", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Numerical Computing Systems", teacher: "Mr. Asim Maqsood", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Numerical Computing Systems (Lab)", teacher: "Mr. Asim Maqsood", roomType: "itlab", slots: 5, sessionsPerWeek: 1 }
    ],
    "BSES|4th": [
      { course: "Data Structures and Algorithms", teacher: "Mr. Atique ur Rehman", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Data Structures and Algorithms (Lab)", teacher: "Mr. Atique ur Rehman", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Computer Architecture", teacher: "Mr. Wisal Khan", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Integrated Circuits", teacher: "Dr. Ghulam Shabbir", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Integrated Circuits (Lab)", teacher: "Mr. Muhammad Muti Ur Rauf", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Embedded Software Systems Lab", teacher: "Mr. Abdul Hannan", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Expository Writing", teacher: "Ms. Zainab Masood", roomType: "lecture", slots: 3, sessionsPerWeek: 2 },
      { course: "Entrepreneurship", teacher: "Mr. Ahmad Atta", roomType: "lecture", slots: 3, sessionsPerWeek: 1 }
    ],
    "BSES|5th": [
      { course: "Introduction of Artificial Intelligence", teacher: "Dr. Muhammad Awais", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Introduction of Artificial Intelligence (Lab)", teacher: "Mr. Ali Hassan", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Operating System (Lab)", teacher: "Mr. Muhammad Usman Hanif", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "System On-Chip Design (Lab)", teacher: "Mr. Nouman Akbar", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Embedded Systems Development (Lab)", teacher: "Mr. Layeq Ali", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Embedded System Architecture", teacher: "Dr. Muhammad Irfan", roomType: "online", slots: 3, sessionsPerWeek: 2 },
      { course: "Cyber Networks and Security", teacher: "Dr. Gauhar Ali", roomType: "online", slots: 3, sessionsPerWeek: 2 }
    ],
    "BSES|6th": [
      { course: "Intelligent Database Systems", teacher: "Mr. Shahid Khan", roomType: "lecture", slots: 3, sessionsPerWeek: 1 },
      { course: "Intelligent Database Systems (Lab)", teacher: "Mr. Shahid Khan", roomType: "itlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Machine Learning Operations (Lab)", teacher: "Mr. Sikandar Hayat", roomType: "hwlab", slots: 6, sessionsPerWeek: 1 },
      { course: "Artificial Intelligence Accelerators (Lab)", teacher: "Mr. Nouman Akbar", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 },
      { course: "Python for Embedded Systems (Lab)", teacher: "Dr. Tahir Akram", roomType: "hwlab", slots: 5, sessionsPerWeek: 2 },
      { course: "Secure Embedded Systems", teacher: "Dr. Sohaib Aslam", roomType: "hwlab", slots: 5, sessionsPerWeek: 1 }
    ],
    "BSES|7th": [
      { course: "AI-Driven Security Operations", teacher: "Mr. Fasih Ullah", roomType: "lecture", slots: 5, sessionsPerWeek: 1 },
      { course: "Intelligent Control", teacher: "Dr. Muhammad Kazim", roomType: "lecture", slots: 5, sessionsPerWeek: 1 },
      { course: "Intelligent Vision Systems (Lab)", teacher: "Dr. Muhammad Kazim", roomType: "hwlab", slots: 6, sessionsPerWeek: 1 },
      { course: "Cybersecurity for IoT Systems (Lab)", teacher: "Dr. Sohaib Khatak", roomType: "hwlab", slots: 6, sessionsPerWeek: 1 },
      { course: "Deep and Reinforcement Learning", teacher: "Ms. Roufa Asghar", roomType: "lecture", slots: 5, sessionsPerWeek: 1 }
    ]
  };

  // Helper to construct session objects concisely
  let _seq = 1;
  const s = (day, room, start, end, course, degree, semester, section, teacher, kind = "theory", combined = null) => ({
    id: `v19-${_seq++}`,
    day,
    room,
    start, // 0..19
    end,   // 1..20 (exclusive)
    course,
    degree,
    semester,
    section, // e.g. "Sec A" or "Sec A+B+C+D"
    combinedSections: combined, // optional array of section labels if combined
    teacher,
    kind, // "theory" | "lab" | "online" | "reserved"
    source: "Official Fall 2026 v1.9"
  });

  // Official Fall 2026 Version 1.9 (w.e.f 30-11-2026) Baseline Schedule
  const BASELINE_SESSIONS = [
    // ==================== MONDAY ====================
    s("Monday", "ITC-303", 0, 3, "Linear Algebra and Differential Equations", "BSES", "2nd", "Sec B", "Mr. Khalid Arif"),
    s("Monday", "ITC-303", 5, 8, "Linear Algebra and Differential Equations", "BSRAI", "2nd", "Sec A", "Mr. Khalid Arif"),
    s("Monday", "ITC-303", 8, 11, "Electronic Devices and Applications", "BSES", "3rd", "Sec A", "Ms. Kinzah Noor"),
    s("Monday", "ITC-303", 12, 16, "Object Oriented Design", "BSRAI", "3rd", "Sec D", "Mr. Wisal Khan"),
    s("Monday", "ITC-303", 17, 20, "Cyber Networks and Security (Online)", "BSES", "5th", "Sec A+B+C+D", "Dr. Gauhar Ali", "online", ["Sec A", "Sec B", "Sec C", "Sec D"]),

    s("Monday", "E2-303", 0, 3, "Object Oriented Design", "BSRAI", "3rd", "Sec D", "Mr. Wisal Khan"),
    s("Monday", "E2-303", 5, 8, "Academic and Business Writing", "BSRAI", "3rd", "Sec B", "Ms. Hamna Naveed"),
    s("Monday", "E2-303", 8, 11, "Electronic Devices and Circuits", "BSRAI", "3rd", "Sec B", "Col. Salamat Ullah"),
    s("Monday", "E2-303", 12, 16, "Academic and Business Writing", "BSRAI", "3rd", "Sec C", "Ms. Hamna Naveed"),

    s("Monday", "E2-304", 0, 3, "Linear Circuit and Network Analysis", "BSRAI", "1st", "Sec B", "Hafiz Abubaker Shakoor"),
    s("Monday", "E2-304", 3, 6, "Linear Circuit and Network Analysis", "BSRAI", "1st", "Sec C", "Hafiz Abubaker Shakoor"),
    s("Monday", "E2-304", 6, 9, "Exploratory Data Analysis", "BSRAI", "4th", "Sec B", "Mr. Ali Hassan Sherazi"),
    s("Monday", "E2-304", 9, 12, "Academic and Business Writing", "BSRAI", "3rd", "Sec D", "Ms. Hamna Naveed"),
    s("Monday", "E2-304", 12, 15, "Programming Fundamentals", "BSRAI", "2nd", "Sec A", "Ms. Samawal Razi"),

    s("Monday", "E2-315", 0, 3, "Robotic Elements Design", "BSRAI", "5th", "Sec B", "Mr. Nouman Liaqat"),
    s("Monday", "E2-315", 5, 8, "Programming Fundamentals", "BSES", "2nd", "Sec B", "Mr. Imran Siddiq"),
    s("Monday", "E2-315", 8, 11, "Civics and Community Engagement", "BSES", "2nd", "Sec A", "Ms. Iqra Yousaf"),
    s("Monday", "E2-315", 11, 14, "Pre Calculus (Pre-Med/FA-IT)", "BSRAI", "1st", "Sec A+B+C+D", "Mr. Amjad Iqbal", "theory", ["Sec A", "Sec B", "Sec C", "Sec D"]),
    s("Monday", "E2-315", 14, 17, "Vector and Tensor Analysis", "BSRAI", "3rd", "Sec A", "Dr. Zafar Iqbal"),

    s("Monday", "E2-321", 0, 3, "Modeling of Dynamic Systems", "BSRAI", "3rd", "Sec C", "Mr. Hamid Iftikhar"),
    s("Monday", "E2-321", 6, 9, "Engineering Mechanics", "BSRAI", "2nd", "Sec B", "Mr. Muhammad Usman"),
    s("Monday", "E2-321", 9, 12, "Engineering Mechanics", "BSRAI", "2nd", "Sec A", "Mr. Muhammad Usman"),
    s("Monday", "E2-321", 12, 15, "Civics and Community Engagement", "BSES", "2nd", "Sec B", "Ms. Aiman Mujeeb"),

    s("Monday", "E2-425", 0, 3, "Introduction to Robotics", "BSRAI", "4th", "Sec B", "Mr. Inzimam Ul Haq"),
    s("Monday", "E2-425", 3, 6, "Introduction to Robotics", "BSRAI", "4th", "Sec A", "Mr. Inzimam Ul Haq"),
    s("Monday", "E2-425", 6, 9, "Object Oriented Design", "BSRAI", "3rd", "Sec A", "Mr. Shahid Khan"),
    s("Monday", "E2-425", 9, 11, "Functional English", "BSES", "2nd", "Sec B", "Ms. Ammara Afzaal"),
    s("Monday", "E2-425", 11, 14, "Programming Fundamentals", "BSRAI", "2nd", "Sec B", "Mr. Imran Saddiq"),
    s("Monday", "E2-425", 15, 18, "Linear Algebra and Differential Equations", "BSRAI", "2nd", "Sec B", "Mr. Khalid Arif"),

    s("Monday", "ITC-514", 0, 3, "ICT and Programming", "BSRAI", "1st", "Sec D", "Mr. Amjad Khan"),
    s("Monday", "ITC-514", 3, 6, "ICT and Prompt Engineering", "BSES", "1st", "Sec E", "Mr. M Amjad Khan"),
    s("Monday", "ITC-514", 6, 9, "Civics and Community Engagement", "BSRAI", "4th", "Sec A", "Ms. Aiman Mujeeb"),

    s("Monday", "E2-504", 0, 6, "AI-Driven Security Operations", "BSES", "7th", "Sec A", "Mr. Fasih Ullah"),
    s("Monday", "E2-504", 6, 8, "Functional English", "BSES", "2nd", "Sec A", "Ms. Ammara Afzaal"),
    s("Monday", "E2-504", 8, 11, "Robotic Elements Design", "BSRAI", "5th", "Sec A", "Mr. Anwar Ul Hassan"),
    s("Monday", "E2-504", 12, 16, "Calculus and Analytical Geometry", "BSES", "1st", "Sec A", "Dr. Muhammad Rafaqat"),

    s("Monday", "Lab E2-209", 3, 6, "ICT and Programming", "BSRAI", "1st", "Sec B", "Mr. Ali Hassan"),
    s("Monday", "Lab E2-209", 6, 9, "Linear Circuit and Network Analysis", "BSRAI", "1st", "Sec D", "Hafiz Abubaker Shakoor"),
    s("Monday", "Lab E2-209", 9, 12, "Calculus and Analytical Geometry", "BSES", "1st", "Sec B", "Dr. Muhammad Rafaqat"),
    s("Monday", "Lab E2-209", 12, 17, "Systems on Chip Design (Workshop)", "BSES", "5th", "Sec A", "Workshop Faculty", "lab"),

    s("Monday", "Conference Room E2-3rd", 6, 9, "Translation of the Qur'an- II", "BSES", "3rd", "Sec B", "Islamic Studies Faculty"),

    s("Monday", "ITLAB E1-205", 1, 6, "ICT and Prompt Engineering (Lab)", "BSES", "1st", "Sec B", "Samawal Razi", "lab"),
    s("Monday", "ITLAB E1-205", 6, 11, "ICT and Prompt Engineering (Lab)", "BSES", "1st", "Sec C", "Ms. Saba Mehmood", "lab"),
    s("Monday", "ITLAB E1-205", 11, 16, "ICT and Prompt Engineering (Lab)", "BSES", "1st", "Sec E", "Mr. M Amjad Khan", "lab"),

    s("Monday", "ITLAB E1-206", 0, 5, "Programming Fundamentals (Lab)", "BSES", "2nd", "Sec A", "Mr. Imran Saddiq", "lab"),
    s("Monday", "ITLAB E1-206", 6, 8, "English Language Proficiency", "BSRAI", "1st", "Sec A", "Ms. Mamoona Sarwar"),
    s("Monday", "ITLAB E1-206", 8, 10, "English Language Proficiency", "BSRAI", "1st", "Sec B", "Ms. Mamoona Sarwar"),
    s("Monday", "ITLAB E1-206", 10, 12, "English Language Proficiency", "BSRAI", "1st", "Sec C", "Ms. Mamoona Sarwar"),
    s("Monday", "ITLAB E1-206", 12, 17, "Object Oriented Design (Lab)", "BSES", "3rd", "Sec A", "Mr. Muhammad Usman Hanif", "lab"),

    s("Monday", "ITLAB E1-307", 1, 6, "Object Oriented Design (Lab)", "BSES", "3rd", "Sec B", "Ms. Umaira Ahmad Sial", "lab"),
    s("Monday", "ITLAB E1-307", 6, 11, "Object Oriented Design (Lab)", "BSES", "3rd", "Sec C", "Ms. Umaira Ahmad Sial", "lab"),
    s("Monday", "ITLAB E1-307", 11, 16, "Object Oriented Design (Lab)", "BSES", "3rd", "Sec E", "Ms. Saba Mehmood", "lab"),

    s("Monday", "ITLAB E2-507", 6, 12, "Operating System (Lab)", "BSES", "5th", "Sec B", "Mr. Muhammad Usman Hanif", "lab"),
    s("Monday", "ITLAB E2-507", 12, 17, "Intelligent Database Systems (Lab)", "BSES", "6th", "Sec A", "Mr. Shahid Khan", "lab"),

    s("Monday", "Electro & Communi LAB E1-105", 1, 6, "Electronic Devices and Circuits (Lab)", "BSRAI", "3rd", "Sec A", "Mr. Muhammad Muti Ur Rauf", "lab"),
    s("Monday", "Electro & Communi LAB E1-105", 6, 11, "Electronic Devices and Circuits (Lab)", "BSRAI", "3rd", "Sec C", "Mr. Muhammad Muti Ur Rauf", "lab"),
    s("Monday", "Electro & Communi LAB E1-105", 11, 17, "Electronic Devices and Circuits (Lab)", "BSRAI", "3rd", "Sec B", "Mr. Muhammad Muti Ur Rauf", "lab"),

    s("Monday", "Project LAB E1-404", 6, 12, "Intelligent Vision Systems (Lab)", "BSES", "7th", "Sec A", "Dr. Muhammad Kazim", "lab"),
    s("Monday", "Project LAB E1-404", 12, 17, "ROS and Robot Programming (Lab)", "BSRAI", "5th", "Sec B", "Dr. Muhammad Kazim", "lab"),

    s("Monday", "Electro and Embedded Lab E1-401", 0, 5, "Embedded Software Systems (Lab)", "BSRAI", "5th", "Sec A", "Mr. Layeq Ali", "lab"),
    s("Monday", "Electro and Embedded Lab E1-401", 6, 11, "Embedded Systems Development (Lab)", "BSES", "5th", "Sec C", "Mr. Layeq Ali", "lab"),

    s("Monday", "Electrical Circuits Lab E1-107", 1, 6, "Linear Circuit and Network Analysis (Lab)", "BSRAI", "1st", "Sec A", "Mr. Abaid ur Rehman", "lab"),
    s("Monday", "Electrical Circuits Lab E1-107", 6, 11, "Linear Circuit and Network Analysis (Lab)", "BSES", "1st", "Sec A", "Faheem Ur Rehman", "lab"),
    s("Monday", "Electrical Circuits Lab E1-107", 12, 18, "Linear Circuit and Network Analysis (Lab)", "BSRAI", "1st", "Sec B", "Mr. Abdul Rehman EE", "lab"),

    s("Monday", "Embedded Systems LAB E1-106", 1, 6, "Digital Electronics (Lab)", "BSRAI", "2nd", "Sec B", "Mr. Saqib Khalid", "lab"),
    s("Monday", "Embedded Systems LAB E1-106", 6, 11, "Digital System Design (Lab)", "BSES", "3rd", "Sec E", "Ms. Ayesha Awan", "lab"),
    s("Monday", "Embedded Systems LAB E1-106", 11, 17, "Digital Logic Design (Lab)", "BSES", "2nd", "Sec A", "Ms. Ayesha Awan", "lab"),

    // ==================== TUESDAY ====================
    s("Tuesday", "ITC-303", 0, 3, "Vector and Tensor Analysis", "BSRAI", "3rd", "Sec B", "Dr. Zafar Iqbal"),
    s("Tuesday", "ITC-303", 3, 6, "Vector and Tensor Analysis", "BSRAI", "3rd", "Sec C", "Dr. Zafar Iqbal"),
    s("Tuesday", "ITC-303", 6, 9, "Digital System Design", "BSES", "3rd", "Sec C", "Mr. Bilal Saqib"),
    s("Tuesday", "ITC-303", 9, 13, "Electronic Devices and Circuits", "BSRAI", "3rd", "Sec A", "Col. Salamat Ullah"),
    s("Tuesday", "ITC-303", 13, 17, "Electronic Devices and Applications", "BSES", "3rd", "Sec C", "Ms. Kinzah Noor"),

    s("Tuesday", "E2-303", 0, 3, "Linear Algebra and Differential Equations", "BSES", "2nd", "Sec A", "Mr. Khalid Arif"),
    s("Tuesday", "E2-303", 3, 6, "Linear Algebra and Differential Equations", "BSES", "2nd", "Sec B", "Mr. Khalid Arif"),
    s("Tuesday", "E2-303", 6, 9, "Linear Circuit and Network Analysis", "BSES", "1st", "Sec C", "Dr. Adeel Saleem"),
    s("Tuesday", "E2-303", 9, 12, "Exploratory Data Analysis", "BSRAI", "4th", "Sec B", "Mr. Ali Hassan Sherazi"),
    s("Tuesday", "E2-303", 12, 16, "ICT and Prompt Engineering", "BSES", "1st", "Sec C", "Ms. Saba Mehmood"),

    s("Tuesday", "E2-304", 0, 3, "Digital Logic Design", "BSES", "2nd", "Sec B", "Ms. Ayesha Awan"),
    s("Tuesday", "E2-304", 3, 6, "Calculus and Analytical Geometry", "BSRAI", "1st", "Sec D", "Mr. Waseem Ahmad"),
    s("Tuesday", "E2-304", 7, 10, "Digital Logic Design", "BSES", "2nd", "Sec A", "Ms. Ayesha Awan"),
    s("Tuesday", "E2-304", 10, 13, "Pre Calculus (Pre-Med/FA-IT)", "BSES", "1st", "Sec A+B+C+E", "Mr. Amjad Iqbal", "theory", ["Sec A", "Sec B", "Sec C", "Sec E"]),
    s("Tuesday", "E2-304", 13, 17, "Pre Calculus (Pre-Med/FA-IT)", "BSRAI", "1st", "Sec A+B+C+D", "Mr. Amjad Iqbal", "theory", ["Sec A", "Sec B", "Sec C", "Sec D"]),

    s("Tuesday", "E2-315", 0, 4, "Intelligent Database Systems", "BSES", "6th", "Sec A", "Mr. Shahid Khan"),
    s("Tuesday", "E2-315", 4, 6, "Robotic Sensors & Actuators", "BSRAI", "4th", "Sec A", "Mr. Inzimam Ul Haq"),
    s("Tuesday", "E2-315", 6, 9, "Calculus and Analytical Geometry", "BSRAI", "1st", "Sec C", "Ms. Nighat Batool"),
    s("Tuesday", "E2-315", 9, 12, "Electronic Devices and Applications", "BSES", "3rd", "Sec B", "Ms. Kinzah Noor"),
    s("Tuesday", "E2-315", 12, 16, "Linear Circuit and Network Analysis", "BSES", "1st", "Sec E", "Dr. Adeel Saleem"),

    s("Tuesday", "E2-321", 0, 2, "Functional English", "BSRAI", "2nd", "Sec A", "Ms. Ammara Afzaal"),
    s("Tuesday", "E2-321", 2, 6, "Modeling of Dynamic Systems", "BSRAI", "3rd", "Sec D", "Mr. Hamid Iftikhar"),
    s("Tuesday", "E2-321", 6, 9, "Introduction to Robotics", "BSRAI", "4th", "Sec B", "Mr. Inzimam Ul Haq"),
    s("Tuesday", "E2-321", 9, 13, "Introduction to Robotics", "BSRAI", "4th", "Sec A", "Mr. Inzimam Ul Haq"),
    s("Tuesday", "E2-321", 13, 17, "Object Oriented Design", "BSES", "3rd", "Sec B", "Ms. Umaira Ahmad Sial"),

    s("Tuesday", "E2-425", 0, 2, "Robotic Sensors & Actuators", "BSRAI", "4th", "Sec B", "Mr. Inzimam Ul Haq"),
    s("Tuesday", "E2-425", 2, 6, "Numerical Computing Systems", "BSES", "3rd", "Sec C", "Mr. Asim Maqsood"),
    s("Tuesday", "E2-425", 6, 9, "Numerical Computing Systems", "BSES", "3rd", "Sec A", "Mr. Asim Maqsood"),
    s("Tuesday", "E2-425", 9, 13, "Numerical Computing with Python", "BSRAI", "3rd", "Sec C", "Mr. Asim Maqsood"),
    s("Tuesday", "E2-425", 13, 16, "Vector and Tensor Analysis", "BSRAI", "3rd", "Sec D", "Dr. Zafar Iqbal"),
    s("Tuesday", "E2-425", 17, 20, "Linear Algebra and Differential Equations", "BSRAI", "2nd", "Sec A", "Mr. Khalid Arif"),

    s("Tuesday", "ITC-514", 2, 6, "Numerical Computing Systems", "BSES", "3rd", "Sec E", "Ms. Roufa Asghar"),
    s("Tuesday", "ITC-514", 6, 9, "Academic and Business Writing", "BSRAI", "3rd", "Sec A", "Ms. Hamna Naveed"),
    s("Tuesday", "ITC-514", 9, 13, "Numerical Computing With Python", "BSRAI", "3rd", "Sec B", "Ms. Roufa Asghar"),
    s("Tuesday", "ITC-514", 13, 16, "Academic and Business Writing", "BSRAI", "3rd", "Sec C", "Ms. Hamna Naveed"),
    s("Tuesday", "ITC-514", 16, 20, "Embedded System Architecture (Online)", "BSES", "5th", "Sec A+B+C+D", "Dr. Muhammad Irfan", "online", ["Sec A", "Sec B", "Sec C", "Sec D"]),

    s("Tuesday", "E2-504", 0, 3, "Power Electronics", "BSRAI", "4th", "Sec A", "Dr. Ghulam Shabbir"),
    s("Tuesday", "E2-504", 3, 6, "Functional English", "BSES", "2nd", "Sec A", "Ms. Ammara Afzaal"),
    s("Tuesday", "E2-504", 6, 9, "Exploratory Data Analysis", "BSRAI", "4th", "Sec A", "Mr. Ali Hassan Sherazi"),
    s("Tuesday", "E2-504", 11, 17, "Intelligent Control", "BSES", "7th", "Sec A", "Dr. Muhammad Kazim"),

    s("Tuesday", "Lab E2-209", 0, 3, "Materials and Manufacturing Methods", "BSRAI", "5th", "Sec A", "Hafiz Waqas Khalid"),
    s("Tuesday", "Lab E2-209", 3, 6, "Digital Electronics", "BSRAI", "2nd", "Sec A", "Dr. Adeel Saleem"),
    s("Tuesday", "Lab E2-209", 6, 10, "Linear Circuit and Network Analysis", "BSES", "1st", "Sec A", "Faheem Ur Rehman"),
    s("Tuesday", "Lab E2-209", 13, 17, "Calculus and Analytical Geometry", "BSES", "1st", "Sec A", "Dr. Muhammad Rafaqat"),

    s("Tuesday", "ITLAB E1-205", 1, 6, "Robotic Elements Design (Lab)", "BSRAI", "5th", "Sec B", "Mr. Nouman Liaqat", "lab"),
    s("Tuesday", "ITLAB E1-205", 6, 11, "Programming Fundamentals (Lab)", "BSES", "2nd", "Sec B", "Mr. Imran Siddiq", "lab"),
    s("Tuesday", "ITLAB E1-205", 11, 17, "Programming Fundamentals (Lab)", "BSRAI", "2nd", "Sec A", "Ms. Samawal Razi", "lab"),

    s("Tuesday", "ITLAB E1-206", 2, 4, "English Composition and Comprehension", "BSES", "1st", "Sec A", "Ms. Asia Khan"),
    s("Tuesday", "ITLAB E1-206", 4, 6, "English Composition and Comprehension", "BSES", "1st", "Sec B", "Ms. Asia Khan"),
    s("Tuesday", "ITLAB E1-206", 6, 8, "English Composition and Comprehension", "BSES", "1st", "Sec E", "Ms. Asia Khan"),
    s("Tuesday", "ITLAB E1-206", 10, 12, "Functional English", "BSRAI", "2nd", "Sec B", "Ms. Ammara Afzaal"),
    s("Tuesday", "ITLAB E1-206", 12, 17, "Computer Aided Design (Lab)", "BSRAI", "2nd", "Sec B", "Hafiz Waqas Khalid", "lab"),

    s("Tuesday", "ITLAB E1-307", 0, 5, "Exploratory Data Analysis (Lab)", "BSES", "4th", "Sec A", "Mr. Ali Hassan Sherazi", "lab"),
    s("Tuesday", "ITLAB E1-307", 6, 11, "Robotic Elements Design (Lab)", "BSRAI", "5th", "Sec A", "Mr. Nouman Liaqat", "lab"),
    s("Tuesday", "ITLAB E1-307", 12, 17, "Data Structures and Algorithms (Lab)", "BSES", "4th", "Sec A", "Mr. Atique ur Rehman", "lab"),

    s("Tuesday", "ITLAB E2-502", 12, 17, "Robotic Elements Design (Lab)", "BSRAI", "5th", "Sec C", "Mr. Nouman Liaqat", "lab"),

    s("Tuesday", "Project LAB E1-404", 0, 6, "Cybersecurity for IoT Systems (Lab)", "BSES", "7th", "Sec A", "Dr. Sohaib Khatak", "lab"),
    s("Tuesday", "Project LAB E1-404", 6, 11, "Artificial Intelligence Accelerators (Lab)", "BSES", "6th", "Sec A", "Mr. Nouman Akbar", "lab"),
    s("Tuesday", "Project LAB E1-404", 12, 17, "Python for Embedded Systems (Lab)", "BSES", "6th", "Sec A", "Dr. Tahir Akram", "lab"),

    s("Tuesday", "Electro and Embedded Lab E1-401", 6, 11, "Digital Electronics (Lab)", "BSRAI", "2nd", "Sec A", "Mr. Saqib Khalid", "lab"),
    s("Tuesday", "Electro and Embedded Lab E1-401", 12, 17, "Embedded Systems Development (Lab)", "BSES", "5th", "Sec A", "Mr. Layeq Ali", "lab"),

    s("Tuesday", "Electro & Communi LAB E1-105", 1, 6, "Electronic Devices and Applications (Lab)", "BSES", "3rd", "Sec B", "Mr. Abaid ur Rehman", "lab"),
    s("Tuesday", "Electro & Communi LAB E1-105", 6, 11, "Electronic Devices and Circuits (Lab)", "BSRAI", "3rd", "Sec D", "Mr. Abaid ur Rehman", "lab"),
    s("Tuesday", "Electro & Communi LAB E1-105", 11, 17, "Electronic Devices and Applications (Lab)", "BSES", "3rd", "Sec A", "Mr. Abaid ur Rehman", "lab"),

    s("Tuesday", "Electrical Circuits Lab E1-107", 1, 6, "Linear Circuit and Network Analysis (Lab)", "BSRAI", "1st", "Sec C", "Hafiz Abubaker Shakoor", "lab"),
    s("Tuesday", "Electrical Circuits Lab E1-107", 6, 11, "Linear Circuit and Network Analysis (Lab)", "BSRAI", "1st", "Sec D", "Hafiz Abubaker Shakoor", "lab"),
    s("Tuesday", "Electrical Circuits Lab E1-107", 12, 18, "Linear Circuit and Network Analysis (Lab)", "BSES", "1st", "Sec B", "Mr. Faheem Ur Rehman", "lab"),

    s("Tuesday", "Embedded Systems LAB E1-106", 1, 6, "Digital System Design (Lab)", "BSES", "3rd", "Sec A", "Mr. Bilal Saqib", "lab"),
    s("Tuesday", "Embedded Systems LAB E1-106", 6, 11, "Embedded Software Systems (Lab)", "BSRAI", "5th", "Sec C", "Mr. Layeq Ali", "lab"),
    s("Tuesday", "Embedded Systems LAB E1-106", 11, 17, "Introduction to Embedded Systems (Lab)", "BSES", "3rd", "Sec E", "Mr. Zeeshan", "lab"),

    // ==================== WEDNESDAY ====================
    s("Wednesday", "ITC-303", 0, 4, "Introduction of Artificial Intelligence", "BSRAI", "5th", "Sec C", "Dr. Muhammad Awais"),
    s("Wednesday", "ITC-303", 4, 7, "Materials and Manufacturing Methods", "BSRAI", "5th", "Sec C", "Mr. Anwar Ul Hassan"),
    s("Wednesday", "ITC-303", 7, 10, "Digital System Design", "BSES", "3rd", "Sec A", "Mr. Bilal Saqib"),
    s("Wednesday", "ITC-303", 10, 13, "Academic and Business Writing", "BSRAI", "3rd", "Sec D", "Ms. Hamna Naveed"),
    s("Wednesday", "ITC-303", 13, 16, "Academic and Business Writing", "BSRAI", "3rd", "Sec B", "Ms. Hamna Naveed"),

    s("Wednesday", "E2-303", 0, 3, "Data Structures and Algorithms", "BSES", "4th", "Sec A", "Mr. Atique ur Rehman"),
    s("Wednesday", "E2-303", 8, 10, "English Composition and Comprehension", "BSES", "1st", "Sec B", "Ms. Asia Khan"),
    s("Wednesday", "E2-303", 10, 12, "English Composition and Comprehension", "BSES", "1st", "Sec C", "Ms. Asia Khan"),
    s("Wednesday", "E2-303", 12, 15, "Vector and Tensor Analysis", "BSRAI", "3rd", "Sec C", "Dr. Zafar Iqbal"),
    s("Wednesday", "E2-303", 15, 18, "Data Structures and Algorithms", "BSES", "4th", "Sec B", "Mr. Atique ur Rehman"),

    s("Wednesday", "E2-304", 0, 3, "Digital Logic Design", "BSES", "2nd", "Sec B", "Ms. Ayesha Awan"),
    s("Wednesday", "E2-304", 3, 6, "Software Architecture", "BSES", "3rd", "Sec E", "Mr. Sikandar Hayat"),
    s("Wednesday", "E2-304", 6, 9, "Digital Logic Design", "BSES", "2nd", "Sec A", "Ms. Ayesha Awan"),
    s("Wednesday", "E2-304", 9, 12, "Calculus and Analytical Geometry", "BSRAI", "1st", "Sec A", "Ms. Nighat Batool"),
    s("Wednesday", "E2-304", 13, 16, "Calculus and Analytical Geometry", "BSRAI", "1st", "Sec B", "Ms. Nighat Batool"),
    s("Wednesday", "E2-304", 16, 20, "Embedded System Architecture (Online)", "BSES", "5th", "Sec A+B+C+D", "Dr. Muhammad Irfan", "online", ["Sec A", "Sec B", "Sec C", "Sec D"]),

    s("Wednesday", "E2-315", 0, 3, "Software Architecture", "BSES", "3rd", "Sec A", "Mr. Sikandar Hayat"),
    s("Wednesday", "E2-315", 3, 7, "Integrated Circuits", "BSES", "4th", "Sec A", "Dr. Ghulam Shabbir"),
    s("Wednesday", "E2-315", 7, 10, "Power Electronics", "BSRAI", "4th", "Sec B", "Dr. Ghulam Shabbir"),
    s("Wednesday", "E2-315", 10, 13, "Calculus and Analytical Geometry", "BSES", "1st", "Sec B", "Dr. Muhammad Rafaqat"),
    s("Wednesday", "E2-315", 13, 16, "Calculus and Analytical Geometry", "BSES", "1st", "Sec C", "Dr. Muhammad Rafaqat"),

    s("Wednesday", "E2-321", 0, 3, "Engineering Mechanics", "BSRAI", "2nd", "Sec B", "Mr. Muhammad Usman"),
    s("Wednesday", "E2-321", 3, 7, "Object Oriented Design", "BSRAI", "3rd", "Sec C", "Mr. Shahid Khan"),
    s("Wednesday", "E2-321", 7, 10, "Vector and Tensor Analysis", "BSRAI", "3rd", "Sec B", "Dr. Zafar Iqbal"),
    s("Wednesday", "E2-321", 10, 13, "Modeling of Dynamic Systems", "BSRAI", "3rd", "Sec B", "Dr. Khurram Hameed"),
    s("Wednesday", "E2-321", 13, 17, "Digital Electronics", "BSRAI", "2nd", "Sec B", "Dr. Adeel Saleem"),

    s("Wednesday", "E2-425", 0, 4, "Entrepreneurship", "BSRAI", "4th", "Sec B", "Mr. Ahmad Atta"),
    s("Wednesday", "E2-425", 4, 7, "Linear Circuit and Network Analysis", "BSRAI", "1st", "Sec C", "Hafiz Abubaker Shakoor"),
    s("Wednesday", "E2-425", 10, 12, "English Language Proficiency", "BSRAI", "1st", "Sec C", "Ms. Mamoona Sarwar"),
    s("Wednesday", "E2-425", 12, 14, "English Language Proficiency", "BSRAI", "1st", "Sec D", "Ms. Mamoona Sarwar"),
    s("Wednesday", "E2-425", 14, 18, "Entrepreneurship", "BSRAI", "4th", "Sec A", "Mr. Ahmad Atta"),

    s("Wednesday", "ITC-514", 0, 4, "Linear Circuit and Network Analysis", "BSES", "1st", "Sec B", "Mr. Faheem Ur Rehman"),
    s("Wednesday", "ITC-514", 4, 7, "Numerical Computing with Python", "BSRAI", "3rd", "Sec D", "Ms. Roufa Asghar"),
    s("Wednesday", "ITC-514", 7, 11, "Numerical Computing Systems", "BSES", "3rd", "Sec B", "Ms. Roufa Asghar"),
    s("Wednesday", "ITC-514", 12, 15, "Software Architecture", "BSES", "3rd", "Sec C", "Mr. Sikandar Hayat"),
    s("Wednesday", "ITC-514", 15, 18, "Software Architecture", "BSES", "3rd", "Sec B", "Mr. Sikandar Hayat"),

    s("Wednesday", "E2-504", 0, 4, "Object Oriented Design", "BSRAI", "3rd", "Sec B", "Ms. Roufa Asghar"),
    s("Wednesday", "E2-504", 5, 8, "Exploratory Data Analysis", "BSRAI", "4th", "Sec A", "Mr. Ali Hassan Sherazi"),
    s("Wednesday", "E2-504", 9, 12, "Expository Writing", "BSES", "4th", "Sec A", "Ms. Zainab Masood"),
    s("Wednesday", "E2-504", 12, 15, "Expository Writing", "BSES", "4th", "Sec B", "Ms. Saher Zeeshan"),

    s("Wednesday", "Lab E2-209", 0, 3, "Linear Circuit and Network Analysis", "BSRAI", "1st", "Sec B", "Hafiz Abubaker Shakoor"),
    s("Wednesday", "Lab E2-209", 3, 6, "Calculus and Analytical Geometry", "BSES", "1st", "Sec E", "Mr. Waseem Ahmad"),

    s("Wednesday", "ITLAB E1-205", 1, 6, "ICT and Programming (Lab)", "BSRAI", "1st", "Sec A", "Ms. Samawal Razi", "lab"),
    s("Wednesday", "ITLAB E1-205", 6, 8, "English Composition and Comprehension", "BSES", "1st", "Sec C", "Ms. Asia Khan"),
    s("Wednesday", "ITLAB E1-205", 8, 13, "ICT and Programming (Lab)", "BSRAI", "1st", "Sec B", "Mr. Ali Hassan", "lab"),
    s("Wednesday", "ITLAB E1-205", 13, 18, "ICT and Programming (Lab)", "BSRAI", "1st", "Sec C", "Ms. Saba Mehmood", "lab"),

    s("Wednesday", "ITLAB E1-206", 0, 6, "ICT and Programming (Lab)", "BSRAI", "1st", "Sec D", "Mr. Amjad Khan", "lab"),
    s("Wednesday", "ITLAB E1-206", 6, 11, "ICT and Prompt Engineering (Lab)", "BSES", "1st", "Sec A", "Ms. Samawal Razi", "lab"),
    s("Wednesday", "ITLAB E1-206", 12, 17, "Numerical Computing Systems (Lab)", "BSES", "3rd", "Sec E", "Mr. Asim Maqsood", "lab"),

    s("Wednesday", "ITLAB E1-307", 0, 5, "Exploratory Data Analysis (Lab)", "BSES", "4th", "Sec B", "Mr. Ali Hassan Sherazi", "lab"),
    s("Wednesday", "ITLAB E1-307", 6, 11, "Data Structures and Algorithms (Lab)", "BSES", "4th", "Sec B", "Mr. Imran Saddiq", "lab"),

    s("Wednesday", "ITLAB E2-502", 6, 12, "Operating System (Lab)", "BSES", "5th", "Sec A", "Mr. Muhammad Usman Hanif", "lab"),

    s("Wednesday", "Electro & Communi LAB E1-105", 1, 6, "Electronic Devices and Applications (Lab)", "BSES", "3rd", "Sec C", "Mr. Abaid ur Rehman", "lab"),
    s("Wednesday", "Electro & Communi LAB E1-105", 6, 11, "Electronic Devices and Applications (Lab)", "BSES", "3rd", "Sec E", "Mr. Abaid ur Rehman", "lab"),
    s("Wednesday", "Electro & Communi LAB E1-105", 11, 18, "EE Department (Reserved Block)", "DEPT", "Dept", "Reserved", "EE Department", "reserved"),

    s("Wednesday", "Mechanics LAB E2-110", 1, 6, "Engineering Mechanics (Lab)", "BSRAI", "2nd", "Sec A", "Ms. Hamna Saleem", "lab"),
    s("Wednesday", "Mechanics LAB E2-110", 6, 12, "Engineering Mechanics (Lab)", "BSRAI", "2nd", "Sec B", "Ms. Hamna Saleem", "lab"),

    s("Wednesday", "Project LAB E1-404", 6, 12, "Machine Learning Operations (Lab)", "BSES", "6th", "Sec A", "Mr. Sikandar Hayat", "lab"),

    s("Wednesday", "Electrical Circuits Lab E1-107", 1, 6, "Linear Circuit and Network Analysis (Lab)", "BSES", "1st", "Sec C", "Dr. Adeel Saleem", "lab"),
    s("Wednesday", "Electrical Circuits Lab E1-107", 6, 12, "Linear Circuit and Network Analysis (Lab)", "BSES", "1st", "Sec E", "Dr. Adeel Saleem", "lab"),
    s("Wednesday", "Electrical Circuits Lab E1-107", 12, 18, "Robotic Sensors & Actuators (Lab)", "BSRAI", "4th", "Sec B", "Mr. Inzimam Ul Haq", "lab"),

    s("Wednesday", "Embedded Systems LAB E1-106", 1, 6, "Digital System Design (Lab)", "BSES", "3rd", "Sec B", "Mr. Bilal Saqib", "lab"),
    s("Wednesday", "Embedded Systems LAB E1-106", 8, 12, "Robotic Sensors & Actuators (Lab)", "BSRAI", "4th", "Sec A", "Mr. Inzimam Ul Haq", "lab"),
    s("Wednesday", "Embedded Systems LAB E1-106", 12, 18, "Introduction to Embedded Systems (Lab)", "BSES", "3rd", "Sec A", "Mr. Zeeshan Malik", "lab"),

    // ==================== THURSDAY ====================
    s("Thursday", "ITC-303", 0, 3, "Vector and Tensor Analysis", "BSRAI", "3rd", "Sec A", "Dr. Zafar Iqbal"),
    s("Thursday", "ITC-303", 3, 6, "Robotic Elements Design", "BSRAI", "5th", "Sec C", "Mr. Nouman Liaqat"),
    s("Thursday", "ITC-303", 6, 9, "Digital System Design", "BSES", "3rd", "Sec B", "Mr. Bilal Saqib"),
    s("Thursday", "ITC-303", 10, 13, "Functional English", "BSES", "2nd", "Sec B", "Ms. Ammara Afzaal"),
    s("Thursday", "ITC-303", 14, 17, "Functional English", "BSRAI", "2nd", "Sec A", "Ms. Ammara Afzaal"),

    s("Thursday", "E2-303", 0, 3, "Linear Circuit and Network Analysis", "BSRAI", "1st", "Sec D", "Hafiz Abubaker Shakoor"),
    s("Thursday", "E2-303", 3, 7, "ICT and Programming", "BSRAI", "1st", "Sec C", "Ms. Saba Mehmood"),
    s("Thursday", "E2-303", 8, 12, "Modeling of Dynamic Systems", "BSRAI", "3rd", "Sec A", "Mr. Anwar Ul Hassan"),
    s("Thursday", "E2-303", 12, 16, "Civics and Community Engagement", "BSRAI", "4th", "Sec B", "Ms. Aiman Mujeeb"),

    s("Thursday", "E2-315", 4, 8, "Electronic Devices and Circuits", "BSRAI", "3rd", "Sec D", "Ms. Kinzah Noor"),
    s("Thursday", "E2-315", 8, 11, "Vector and Tensor Analysis", "BSRAI", "3rd", "Sec D", "Dr. Zafar Iqbal"),
    s("Thursday", "E2-315", 11, 14, "Engineering Mechanics", "BSRAI", "2nd", "Sec A", "Mr. Muhammad Usman"),
    s("Thursday", "E2-315", 14, 17, "Calculus and Analytical Geometry", "BSES", "1st", "Sec C", "Dr. Muhammad Rafaqat"),

    s("Thursday", "E2-321", 3, 6, "Linear Circuit and Network Analysis", "BSRAI", "1st", "Sec A", "Hafiz Abubaker Shakoor"),
    s("Thursday", "E2-321", 6, 10, "Introduction of Artificial Intelligence", "BSES", "5th", "Sec A", "Dr. Muhammad Awais"),
    s("Thursday", "E2-321", 10, 13, "Electronic Devices and Circuits", "BSRAI", "3rd", "Sec C", "Col. Salamat Ullah"),
    s("Thursday", "E2-321", 13, 17, "Academic and Business Writing", "BSRAI", "3rd", "Sec A", "Ms. Hamna Naveed"),

    s("Thursday", "E2-425", 0, 3, "Linear Algebra and Differential Equations", "BSRAI", "2nd", "Sec B", "Mr. Khalid Arif"),
    s("Thursday", "E2-425", 3, 6, "Power Electronics", "BSRAI", "4th", "Sec B", "Dr. Ghulam Shabbir"),
    s("Thursday", "E2-425", 6, 9, "Power Electronics", "BSRAI", "4th", "Sec A", "Dr. Ghulam Shabbir"),
    s("Thursday", "E2-425", 9, 11, "Computer Aided Design", "BSRAI", "2nd", "Sec A", "Hafiz Waqas Khalid"),
    s("Thursday", "E2-425", 12, 17, "Integrated Circuits", "BSES", "4th", "Sec B", "Dr. Ghulam Shabbir"),

    s("Thursday", "E2-304", 0, 4, "Programming Fundamentals", "BSES", "2nd", "Sec A", "Mr. Imran Saddiq"),
    s("Thursday", "E2-304", 4, 8, "Linear Algebra and Differential Equations", "BSES", "2nd", "Sec A", "Mr. Khalid Arif"),
    s("Thursday", "E2-304", 8, 11, "Software Architecture", "BSES", "3rd", "Sec C", "Mr. Sikandar Hayat"),
    s("Thursday", "E2-304", 11, 14, "Software Architecture", "BSES", "3rd", "Sec E", "Mr. Sikandar Hayat"),
    s("Thursday", "E2-304", 14, 18, "Object Oriented Design", "BSES", "3rd", "Sec E", "Ms. Saba Mehmood"),

    s("Thursday", "ITC-514", 0, 3, "Software Architecture", "BSES", "3rd", "Sec A", "Mr. Sikandar Hayat"),
    s("Thursday", "ITC-514", 3, 6, "Software Architecture", "BSES", "3rd", "Sec B", "Mr. Sikandar Hayat"),
    s("Thursday", "ITC-514", 6, 10, "Functional English", "BSRAI", "2nd", "Sec B", "Ms. Ammara Afzaal"),
    s("Thursday", "ITC-514", 10, 13, "Calculus and Analytical Geometry", "BSRAI", "1st", "Sec B", "Mr. Waseem Ahmad"),
    s("Thursday", "ITC-514", 13, 16, "Calculus and Analytical Geometry", "BSRAI", "1st", "Sec D", "Mr. Waseem Ahmad"),
    s("Thursday", "ITC-514", 17, 20, "Cyber Networks and Security (Online)", "BSES", "5th", "Sec A+B+C+D", "Dr. Gauhar Ali", "online", ["Sec A", "Sec B", "Sec C", "Sec D"]),

    s("Thursday", "E2-504", 0, 4, "Exploratory Data Analysis", "BSES", "4th", "Sec B", "Mr. Ali Hassan Sherazi"),
    s("Thursday", "E2-504", 4, 8, "Exploratory Data Analysis", "BSES", "4th", "Sec A", "Mr. Ali Hassan Sherazi"),
    s("Thursday", "E2-504", 8, 12, "Entrepreneurship", "BSES", "4th", "Sec B", "Mr. Ahmad Atta"),
    s("Thursday", "E2-504", 12, 16, "Entrepreneurship", "BSES", "4th", "Sec A", "Mr. Ahmad Atta"),

    s("Thursday", "ITLAB E1-205", 1, 6, "Linux Fundamentals (Lab)", "BSRAI", "4th", "Sec A", "Ms. Umaira Ahmad Sial", "lab"),
    s("Thursday", "ITLAB E1-205", 6, 11, "Linux Fundamentals (Lab)", "BSRAI", "4th", "Sec B", "Ms. Umaira Ahmad Sial", "lab"),
    s("Thursday", "ITLAB E1-205", 11, 17, "Programming Fundamentals (Lab)", "BSRAI", "2nd", "Sec B", "Mr. Imran Saddiq", "lab"),

    s("Thursday", "ITLAB E1-206", 1, 6, "Computer Aided Design (Lab)", "BSRAI", "2nd", "Sec A", "Hafiz Waqas Khalid", "lab"),
    s("Thursday", "ITLAB E1-206", 6, 10, "Numerical Computing Systems (Lab)", "BSES", "3rd", "Sec A", "Mr. Asim Maqsood", "lab"),
    s("Thursday", "ITLAB E1-206", 10, 12, "English Language Proficiency", "BSRAI", "1st", "Sec D", "Ms. Mamoona Sarwar"),
    s("Thursday", "ITLAB E1-206", 12, 18, "Numerical Computing Systems (Lab)", "BSES", "3rd", "Sec C", "Mr. Asim Maqsood", "lab"),

    s("Thursday", "ITLAB E2-502", 0, 6, "Operating System (Lab)", "BSES", "5th", "Sec C", "Mr. Muhammad Usman Hanif", "lab"),

    s("Thursday", "Project LAB E1-404", 6, 11, "ROS and Robot Programming (Lab)", "BSRAI", "5th", "Sec A", "Dr. Muhammad Kazim", "lab"),
    s("Thursday", "Project LAB E1-404", 11, 18, "ROS and Robot Programming (Lab)", "BSRAI", "5th", "Sec C", "Dr. Muhammad Kazim", "lab"),

    s("Thursday", "Lab E2-209", 3, 7, "ICT and Prompt Engineering", "BSES", "1st", "Sec B", "Samawal Razi"),
    s("Thursday", "Lab E2-209", 7, 11, "Pre Calculus (Pre-Med/FA-IT)", "BSES", "1st", "Sec A+B+C+E", "Mr. Amjad Iqbal", "theory", ["Sec A", "Sec B", "Sec C", "Sec E"]),
    s("Thursday", "Lab E2-209", 11, 17, "Deep and Reinforcement Learning", "BSES", "7th", "Sec A", "Ms. Roufa Asghar"),

    s("Thursday", "Electro and Embedded Lab E1-401", 1, 6, "System On-Chip Design (Lab)", "BSES", "5th", "Sec A", "Mr. Nouman Akbar", "lab"),
    s("Thursday", "Electro and Embedded Lab E1-401", 6, 11, "System On-Chip Design (Lab)", "BSES", "5th", "Sec B", "Mr. Nouman Akbar", "lab"),
    s("Thursday", "Electro and Embedded Lab E1-401", 11, 17, "System On-Chip Design (Lab)", "BSES", "5th", "Sec C", "Mr. Nouman Akbar", "lab"),

    s("Thursday", "Electrical Circuits Lab E1-107", 0, 6, "Embedded Software Systems (Lab)", "BSRAI", "5th", "Sec B", "Mr. Layeq Ali", "lab"),
    s("Thursday", "Electrical Circuits Lab E1-107", 6, 11, "Embedded Software Systems (Lab)", "BSRAI", "5th", "Sec C", "Mr. Layeq Ali", "lab"),
    s("Thursday", "Electrical Circuits Lab E1-107", 11, 18, "Embedded Software Systems (Lab)", "BSRAI", "5th", "Sec A", "Mr. Layeq Ali", "lab"),

    s("Thursday", "Embedded Systems LAB E1-106", 1, 6, "Digital System Design (Lab)", "BSES", "3rd", "Sec C", "Mr. Bilal Saqib", "lab"),
    s("Thursday", "Embedded Systems LAB E1-106", 6, 11, "Introduction to Embedded Systems (Lab)", "BSES", "3rd", "Sec E", "Dr. Tahir Akram", "lab"),
    s("Thursday", "Embedded Systems LAB E1-106", 11, 17, "Introduction to Embedded Systems (Lab)", "BSES", "3rd", "Sec B", "Mr. Zeeshan Malik", "lab"),

    // ==================== FRIDAY (Jummah Break: 10..12 => 13:00-14:00) ====================
    s("Friday", "ITC-303", 0, 2, "Calculus and Analytical Geometry", "BSES", "1st", "Sec E", "Mr. Waseem Ahmad"),
    s("Friday", "ITC-303", 2, 4, "English Composition and Comprehension", "BSES", "1st", "Sec E", "Ms. Asia Khan"),
    s("Friday", "ITC-303", 4, 6, "English Composition and Comprehension", "BSES", "1st", "Sec A", "Ms. Asia Khan"),
    s("Friday", "ITC-303", 6, 10, "Object Oriented Design", "BSES", "3rd", "Sec C", "Ms. Umaira Ahmad Sial"),
    s("Friday", "ITC-303", 12, 15, "Expository Writing", "BSES", "4th", "Sec B", "Ms. Saher Zeeshan"),
    s("Friday", "ITC-303", 15, 18, "Expository Writing", "BSES", "4th", "Sec A", "Ms. Zainab Masood"),

    s("Friday", "E2-303", 0, 3, "Calculus and Analytical Geometry", "BSRAI", "1st", "Sec A", "Ms. Nighat Batool"),
    s("Friday", "E2-303", 3, 6, "Calculus and Analytical Geometry", "BSRAI", "1st", "Sec C", "Ms. Nighat Batool"),
    s("Friday", "E2-303", 6, 9, "Robotic Elements Design", "BSRAI", "5th", "Sec B", "Mr. Nouman Liaqat"),
    s("Friday", "E2-303", 12, 15, "Computer Architecture", "BSES", "4th", "Sec A", "Mr. Wisal Khan"),
    s("Friday", "E2-303", 15, 18, "Computer Architecture", "BSES", "4th", "Sec B", "Mr. Wisal Khan"),

    s("Friday", "E2-315", 3, 6, "Linear Circuit and Network Analysis", "BSRAI", "1st", "Sec A", "Hafiz Abubaker Shakoor"),
    s("Friday", "E2-315", 6, 8, "English Language Proficiency", "BSRAI", "1st", "Sec A", "Ms. Mamoona Sarwar"),
    s("Friday", "E2-315", 8, 10, "English Language Proficiency", "BSRAI", "1st", "Sec B", "Ms. Mamoona Sarwar"),
    s("Friday", "E2-315", 12, 17, "Software Architecture", "BSES", "3rd", "Sec D", "Mr. Sikandar Hayat"),
    s("Friday", "E2-315", 17, 20, "Object Oriented Design", "BSES", "3rd", "Sec D", "Mr. Sikandar Hayat"),

    s("Friday", "E2-304", 0, 4, "Digital System Design", "BSES", "3rd", "Sec E", "Ms. Ayesha Awan"),
    s("Friday", "E2-304", 4, 8, "Electronic Devices and Applications", "BSES", "3rd", "Sec E", "Ms. Kinzah Noor"),
    s("Friday", "E2-304", 12, 15, "Introduction of Artificial Intelligence", "BSRAI", "5th", "Sec A", "Dr. Muhammad Awais"),

    s("Friday", "E2-321", 0, 4, "Introduction of Artificial Intelligence", "BSES", "5th", "Sec C", "Dr. Muhammad Awais"),
    s("Friday", "E2-321", 6, 10, "Materials and Manufacturing Methods", "BSRAI", "5th", "Sec C", "Mr. Anwar Ul Hassan"),
    s("Friday", "E2-321", 12, 15, "Robotic Elements Design", "BSRAI", "5th", "Sec C", "Mr. Nouman Liaqat"),
    s("Friday", "E2-321", 15, 17, "Robotic Elements Design", "BSRAI", "5th", "Sec A", "Mr. Anwar Ul Hassan"),

    s("Friday", "E2-425", 1, 5, "Numerical Computing With Python", "BSRAI", "3rd", "Sec A", "Mr. Asim Maqsood"),
    s("Friday", "E2-425", 5, 9, "Introduction of Artificial Intelligence", "BSES", "5th", "Sec B", "Dr. Muhammad Awais"),
    s("Friday", "E2-425", 12, 15, "Object Oriented Design", "BSES", "3rd", "Sec A", "Mr. Muhammad Usman Hanif"),

    s("Friday", "ITC-514", 2, 6, "Software Engineering Department (Reserved)", "DEPT", "Dept", "Reserved", "Software Engineering Dept", "reserved"),
    s("Friday", "ITC-514", 6, 10, "ICT and Prompt Engineering", "BSES", "1st", "Sec A", "Samawal Razi"),
    s("Friday", "ITC-514", 12, 16, "ICT and Programming", "BSRAI", "1st", "Sec A", "Ms. Samawal Razi"),

    s("Friday", "E2-504", 0, 4, "Materials and Manufacturing Methods", "BSRAI", "5th", "Sec A", "Hafiz Waqas Khalid"),
    s("Friday", "E2-504", 4, 6, "Calculus and Analytical Geometry", "BSES", "1st", "Sec E", "Mr. Waseem Ahmad"),
    s("Friday", "E2-504", 12, 15, "Materials and Manufacturing Methods", "BSRAI", "5th", "Sec B", "Hafiz Waqas Khalid"),

    s("Friday", "Lab E2-209", 12, 15, "System on Chip Design (Lab)", "BSES", "5th", "Sec D", "Mr. Abdul Hannan", "lab"),

    s("Friday", "ITLAB E1-205", 0, 5, "Numerical Computing with Python (Lab)", "BSRAI", "3rd", "Sec D", "Ms. Roufa Asghar", "lab"),
    s("Friday", "ITLAB E1-205", 5, 10, "Object Oriented Design (Lab)", "BSRAI", "3rd", "Sec A", "Mr. Shahid Khan", "lab"),
    s("Friday", "ITLAB E1-205", 12, 17, "Object Oriented Design (Lab)", "BSRAI", "3rd", "Sec B", "Ms. Roufa Asghar", "lab"),

    s("Friday", "ITLAB E1-206", 0, 5, "Object Oriented Design (Lab)", "BSRAI", "3rd", "Sec C", "Mr. Shahid Khan", "lab"),
    s("Friday", "ITLAB E1-206", 5, 10, "Numerical Computing with Python (Lab)", "BSRAI", "3rd", "Sec C", "Mr. Asim Maqsood", "lab"),
    s("Friday", "ITLAB E1-206", 15, 20, "Operating System (Lab)", "BSES", "5th", "Sec D", "Mr. Muhammad Usman Hanif", "lab"),

    s("Friday", "ITLAB E1-307", 0, 5, "Introduction of Artificial Intelligence (Lab)", "BSRAI", "5th", "Sec C", "Mr. Atteq Ur Rehman", "lab"),
    s("Friday", "ITLAB E1-307", 5, 10, "Introduction of Artificial Intelligence (Lab)", "BSRAI", "5th", "Sec A", "Mr. Atteq Ur Rehman", "lab"),
    s("Friday", "ITLAB E1-307", 12, 17, "Introduction of Artificial Intelligence (Lab)", "BSES", "5th", "Sec A", "Mr. Atique ur Rehman", "lab"),

    s("Friday", "ITLAB E2-502", 0, 5, "Introduction of Artificial Intelligence (Lab)", "BSES", "5th", "Sec B", "Mr. Ali Hassan", "lab"),
    s("Friday", "AI Computing LAB 502 Shahida Hall", 5, 10, "Introduction of Artificial Intelligence (Lab)", "BSES", "5th", "Sec C", "Mr. Ali Hassan", "lab"),

    s("Friday", "Project LAB E1-404", 0, 5, "Embedded Software Systems (Lab)", "BSRAI", "5th", "Sec B", "Mr. Layeq Ali", "lab"),
    s("Friday", "Project LAB E1-404", 5, 10, "Secure Embedded Systems", "BSES", "6th", "Sec A", "Dr. Sohaib Aslam", "lab"),
    s("Friday", "Project LAB E1-404", 12, 17, "Python for Embedded Systems (Lab)", "BSES", "6th", "Sec A", "Dr. Tahir Akram", "lab"),

    s("Friday", "Electro & Communi LAB E1-105", 0, 5, "Power Electronics (Lab)", "BSRAI", "4th", "Sec B", "Dr. Ghulam Shabbir", "lab"),
    s("Friday", "Electro & Communi LAB E1-105", 5, 10, "Power Electronics (Lab)", "BSRAI", "4th", "Sec A", "Dr. Ghulam Shabbir", "lab"),

    s("Friday", "Electrical Circuits Lab E1-107", 0, 5, "Embedded Software Systems Lab", "BSES", "4th", "Sec B", "Mr. Abdul Hannan", "lab"),
    s("Friday", "Electrical Circuits Lab E1-107", 5, 10, "Embedded Software Systems Lab", "BSES", "4th", "Sec A", "Mr. Abdul Hannan", "lab"),
    s("Friday", "Electrical Circuits Lab E1-107", 12, 17, "Embedded Systems Development (Lab)", "BSES", "5th", "Sec B", "Mr. Layeq Ali", "lab"),

    s("Friday", "Embedded Systems LAB E1-106", 0, 5, "Introduction to Embedded Systems (Lab)", "BSES", "3rd", "Sec A", "Dr. Tahir Akram", "lab"),
    s("Friday", "Embedded Systems LAB E1-106", 5, 10, "Digital Logic Design (Lab)", "BSES", "2nd", "Sec B", "Ms. Ayesha Awan", "lab"),
    s("Friday", "Embedded Systems LAB E1-106", 12, 17, "Introduction to Embedded Systems (Lab)", "BSES", "3rd", "Sec C", "Mr. Zeeshan Malik", "lab"),

    // ==================== SATURDAY ====================
    s("Saturday", "E2-315", 3, 6, "Object Oriented Design", "BSES", "3rd", "Sec D", "Mr. Sikandar Hayat"),
    s("Saturday", "E2-315", 7, 11, "Introduction of Artificial Intelligence", "BSES", "5th", "Sec D", "Dr. Muhammad Awais"),
    s("Saturday", "E2-315", 11, 14, "Introduction of Artificial Intelligence", "BSRAI", "5th", "Sec B", "Dr. Muhammad Awais"),

    s("Saturday", "E2-321", 2, 6, "Linear Circuit and Network Analysis", "BSES", "1st", "Sec D", "Dr. Adeel Saleem"),
    s("Saturday", "E2-321", 8, 11, "Computer Architecture", "BSES", "4th", "Sec A", "Mr. Wisal Khan"),
    s("Saturday", "E2-321", 11, 14, "Computer Architecture", "BSES", "4th", "Sec B", "Mr. Wisal Khan"),

    s("Saturday", "E2-425", 0, 3, "Materials and Manufacturing Methods", "BSRAI", "5th", "Sec B", "Hafiz Waqas Khalid"),

    s("Saturday", "ITLAB E1-205", 0, 5, "Introduction of Artificial Intelligence (Lab)", "BSES", "5th", "Sec D", "Mr. Ali Hassan Sherazi", "lab"),
    s("Saturday", "ITLAB E1-205", 12, 17, "ICT and Prompt Engineering (Lab)", "BSES", "1st", "Sec D", "Mr. M Amjad Khan", "lab"),

    s("Saturday", "ITLAB E1-206", 1, 6, "Numerical Computing With Python (Lab)", "BSRAI", "3rd", "Sec B", "Mr. Asim Maqsood", "lab"),
    s("Saturday", "ITLAB E1-206", 6, 11, "Numerical Computing With Python (Lab)", "BSRAI", "3rd", "Sec A", "Mr. Asim Maqsood", "lab"),
    s("Saturday", "ITLAB E1-206", 11, 16, "Numerical Computing Systems (Lab)", "BSES", "3rd", "Sec B", "Ms. Roufa Asghar", "lab"),

    s("Saturday", "ITLAB E2-504", 6, 11, "Introduction of Artificial Intelligence (Lab)", "BSRAI", "5th", "Sec B", "Mr. Ali Hassan Sherazi", "lab"),

    s("Saturday", "Electro & Communi LAB E1-105", 1, 6, "Integrated Circuits (Lab)", "BSES", "4th", "Sec A", "Mr. Muhammad Muti Ur Rauf", "lab"),
    s("Saturday", "Electro & Communi LAB E1-105", 6, 11, "Integrated Circuits (Lab)", "BSES", "4th", "Sec B", "Mr. Muhammad Muti Ur Rauf", "lab"),

    s("Saturday", "Machine LAB E1-104", 1, 6, "System On-Chip Design (Lab)", "BSES", "5th", "Sec C", "Mr. Nouman Akbar", "lab"),
    s("Saturday", "Machine LAB E1-104", 6, 11, "System On-Chip Design (Lab)", "BSES", "5th", "Sec A", "Mr. Nouman Akbar", "lab"),
    s("Saturday", "Machine LAB E1-104", 11, 16, "System On-Chip Design (Lab)", "BSES", "5th", "Sec B", "Mr. Nouman Akbar", "lab"),

    s("Saturday", "Electro and Embedded Lab E1-401", 0, 5, "Embedded Systems Development (Lab)", "BSES", "5th", "Sec A", "Mr. Layeq Ali", "lab"),
    s("Saturday", "Electro and Embedded Lab E1-401", 6, 11, "Embedded Systems Development (Lab)", "BSES", "5th", "Sec B", "Mr. Layeq Ali", "lab"),
    s("Saturday", "Electro and Embedded Lab E1-401", 11, 16, "Embedded Systems Development (Lab)", "BSES", "5th", "Sec C", "Mr. Layeq Ali", "lab"),

    s("Saturday", "Electrical Circuits Lab E1-107", 1, 6, "Embedded Software Systems Lab", "BSES", "4th", "Sec B", "Mr. Abdul Hannan", "lab"),
    s("Saturday", "Electrical Circuits Lab E1-107", 6, 11, "Linear Circuit and Network Analysis (Lab)", "BSES", "1st", "Sec D", "Dr. Adeel Saleem", "lab"),
    s("Saturday", "Electrical Circuits Lab E1-107", 11, 18, "Embedded Software Systems Lab", "BSES", "4th", "Sec A", "Mr. Abdul Hannan", "lab"),

    s("Saturday", "Embedded Systems LAB E1-106", 1, 6, "Introduction to Embedded Systems (Lab)", "BSES", "3rd", "Sec B", "Dr. Tahir Akram", "lab"),
    s("Saturday", "Embedded Systems LAB E1-106", 6, 11, "Digital System Design (Lab)", "BSES", "3rd", "Sec D", "Mr. Abdul Hannan", "lab"),
    s("Saturday", "Embedded Systems LAB E1-106", 11, 16, "Introduction to Embedded Systems (Lab)", "BSES", "3rd", "Sec C", "Dr. Tahir Akram", "lab"),

    // ==================== SUNDAY ====================
    s("Sunday", "E2-504", 1, 4, "Calculus and Analytical Geometry", "BSES", "1st", "Sec D", "Dr. Muhammad Rafaqat"),
    s("Sunday", "E2-504", 4, 7, "Calculus and Analytical Geometry", "BSES", "1st", "Sec D", "Dr. Muhammad Rafaqat"),
    s("Sunday", "E2-504", 9, 11, "English Composition and Comprehension", "BSES", "1st", "Sec D", "Mr. Jawad Khan Niazi"),
    s("Sunday", "E2-504", 11, 16, "ICT and Prompt Engineering", "BSES", "1st", "Sec D", "Mr. M Amjad Khan"),

    s("Sunday", "E2-425", 1, 4, "Expository Writing", "BSES", "5th", "Sec D", "Mr. Jawad Khan Niazi"),
    s("Sunday", "E2-425", 4, 7, "Expository Writing", "BSES", "5th", "Sec D", "Mr. Jawad Khan Niazi"),
    s("Sunday", "E2-425", 8, 11, "Numerical Computing Systems", "BSES", "3rd", "Sec D", "Mr. Arsalan Ilyas"),
    s("Sunday", "E2-425", 11, 14, "Electronic Devices and Applications", "BSES", "3rd", "Sec D", "Mr. Arsalan Ilyas"),

    s("Sunday", "ITLAB E1-205", 7, 9, "English Composition and Comprehension", "BSES", "1st", "Sec D", "Mr. Jawad Khan Niazi"),
    s("Sunday", "ITLAB E1-205", 14, 18, "Numerical Computing Systems (Lab)", "BSES", "3rd", "Sec D", "Mr. Arsalan Ilyas", "lab"),

    s("Sunday", "Embedded Systems LAB E1-106", 0, 4, "Electronic Devices and Applications (Lab)", "BSES", "3rd", "Sec D", "Mr. Arsalan Ilyas", "lab"),
    s("Sunday", "Embedded Systems LAB E1-106", 4, 8, "Digital System Design (Lab)", "BSES", "3rd", "Sec D", "Mr. Abdul Hannan", "lab")
  ];

  return {
    DAYS,
    SLOTS,
    JUMMAH_SLOTS,
    ROOMS,
    CURRICULUM_TEMPLATES,
    BASELINE_SESSIONS
  };
})();
