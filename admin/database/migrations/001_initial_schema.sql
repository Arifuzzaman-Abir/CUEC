-- City University Events & Clubs (CUEC) - Initial Schema Migration
-- Defines relational schema for Users, Clubs, Wings, Events, Registrations, Announcements, Applications, Gallery

CREATE TABLE IF NOT EXISTS users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    role VARCHAR(32) NOT NULL DEFAULT 'user', -- 'administrator', 'controller', 'user'
    student_id VARCHAR(64) UNIQUE NOT NULL,
    department VARCHAR(255) NOT NULL,
    batch VARCHAR(64),
    semester VARCHAR(64),
    club_affiliation VARCHAR(64),
    assigned_wing VARCHAR(64),
    avatar TEXT,
    phone VARCHAR(32),
    joined_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS clubs (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    short_code VARCHAR(32) NOT NULL,
    description TEXT,
    banner_url TEXT,
    logo_url TEXT,
    founded_year INTEGER,
    president_name VARCHAR(255),
    advisor_name VARCHAR(255),
    advisor_designation VARCHAR(255),
    total_members INTEGER DEFAULT 0,
    accent_color VARCHAR(32) DEFAULT '#D40000',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS club_wings (
    id VARCHAR(64) PRIMARY KEY,
    club_id VARCHAR(64) REFERENCES clubs(id) ON DELETE CASCADE,
    slug VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    kicker VARCHAR(255),
    short_desc TEXT,
    full_desc TEXT,
    badge VARCHAR(64),
    icon_name VARCHAR(64),
    banner_url TEXT,
    vision TEXT,
    weekly_schedule VARCHAR(255),
    room_location VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS events (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    club_id VARCHAR(64) REFERENCES clubs(id),
    wing_slug VARCHAR(64) NOT NULL,
    category VARCHAR(64),
    kicker VARCHAR(255),
    description TEXT,
    full_details TEXT,
    banner_url TEXT,
    date DATE NOT NULL,
    time VARCHAR(64),
    venue VARCHAR(255),
    registration_deadline DATE,
    capacity INTEGER DEFAULT 100,
    registered_count INTEGER DEFAULT 0,
    is_featured BOOLEAN DEFAULT FALSE,
    status VARCHAR(32) DEFAULT 'upcoming',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS event_registrations (
    id VARCHAR(64) PRIMARY KEY,
    event_id VARCHAR(64) REFERENCES events(id) ON DELETE CASCADE,
    user_id VARCHAR(64),
    user_name VARCHAR(255) NOT NULL,
    student_id VARCHAR(64) NOT NULL,
    email VARCHAR(255) NOT NULL,
    department VARCHAR(255),
    registered_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    ticket_code VARCHAR(64) UNIQUE NOT NULL,
    status VARCHAR(32) DEFAULT 'approved',
    approved_by VARCHAR(255),
    approved_at TIMESTAMP WITH TIME ZONE
);

CREATE TABLE IF NOT EXISTS announcements (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    content TEXT NOT NULL,
    club_id VARCHAR(64) DEFAULT 'all',
    wing_slug VARCHAR(64) DEFAULT 'all',
    priority VARCHAR(32) DEFAULT 'general',
    published_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    author_name VARCHAR(255),
    author_role VARCHAR(64),
    attachment_name VARCHAR(255),
    image_url TEXT,
    category VARCHAR(64) DEFAULT 'Notice',
    pinned BOOLEAN DEFAULT FALSE
);

CREATE TABLE IF NOT EXISTS gallery (
    id VARCHAR(64) PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    caption TEXT,
    image_url TEXT NOT NULL,
    club_id VARCHAR(64) NOT NULL,
    wing_slug VARCHAR(64) NOT NULL,
    event_name VARCHAR(255),
    date DATE DEFAULT CURRENT_DATE,
    photog_name VARCHAR(255),
    likes INTEGER DEFAULT 0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS applications (
    id VARCHAR(64) PRIMARY KEY,
    applicant_name VARCHAR(255) NOT NULL,
    applicant_email VARCHAR(255) NOT NULL,
    student_id VARCHAR(64) NOT NULL,
    department VARCHAR(255),
    current_semester VARCHAR(64),
    cgpa VARCHAR(32),
    target_club VARCHAR(64) NOT NULL,
    target_wing VARCHAR(64) NOT NULL,
    statement_of_intent TEXT,
    experience TEXT,
    portfolio_link TEXT,
    status VARCHAR(32) DEFAULT 'pending',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by VARCHAR(255),
    admin_notes TEXT
);
