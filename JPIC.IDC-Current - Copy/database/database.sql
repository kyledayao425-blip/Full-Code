-- ==========================================================
-- JPIC.IDC SCHOLARSHIP MANAGEMENT SYSTEM
-- DATABASE STRUCTURE
-- ==========================================================

CREATE DATABASE IF NOT EXISTS jpic_scholarship
CHARACTER SET utf8mb4
COLLATE utf8mb4_unicode_ci;

USE jpic_scholarship;


-- ==========================================================
-- TABLE: SCHOLARS
-- Main scholar information
-- ==========================================================

CREATE TABLE scholars (

    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    scholar_id VARCHAR(20) NOT NULL UNIQUE,

    photo VARCHAR(255) DEFAULT NULL,

    date_registered DATE NOT NULL,

    -- ==========================
    -- PERSONAL INFORMATION
    -- ==========================

    first_name VARCHAR(100) NOT NULL,

    middle_name VARCHAR(100) DEFAULT NULL,

    last_name VARCHAR(100) NOT NULL,

    gender ENUM('Male', 'Female') DEFAULT NULL,

    birth_date DATE DEFAULT NULL,

    age INT DEFAULT NULL,

    -- ==========================
    -- LOCATION
    -- ==========================

    area_code VARCHAR(255) DEFAULT NULL,

    lrn_number VARCHAR(50) DEFAULT NULL,

    barangay_city VARCHAR(255) DEFAULT NULL,

    complete_address TEXT DEFAULT NULL,

    -- ==========================
    -- PARENTS
    -- ==========================

    father_name VARCHAR(255) DEFAULT NULL,

    father_occupation VARCHAR(255) DEFAULT NULL,

    mother_name VARCHAR(255) DEFAULT NULL,

    mother_occupation VARCHAR(255) DEFAULT NULL,

    -- ==========================
    -- GUARDIAN
    -- ==========================

    guardian_name VARCHAR(255) DEFAULT NULL,

    guardian_relation VARCHAR(100) DEFAULT NULL,

    guardian_contact VARCHAR(50) DEFAULT NULL,

    guardian_occupation VARCHAR(255) DEFAULT NULL,

    years_sponsored INT DEFAULT 0,

    -- ==========================
    -- FAMILY INCOME
    -- ==========================

    monthly_income VARCHAR(100) DEFAULT NULL,

    -- ==========================
    -- SCHOOL INFORMATION
    -- ==========================

    school_name VARCHAR(255) DEFAULT NULL,

    school_level VARCHAR(100) DEFAULT NULL,

    grade_year VARCHAR(100) DEFAULT NULL,

    school_student_id VARCHAR(100) DEFAULT NULL,

    average_grade DECIMAL(5,2) DEFAULT NULL,

    academic_status ENUM(
        'Active',
        'For Review',
        'On Hold',
        'Inactive'
    ) DEFAULT 'Active',

    -- ==========================
    -- ACADEMIC STANDING
    -- ==========================

    study_problem ENUM('Yes', 'No') DEFAULT 'No',

    study_reason TEXT DEFAULT NULL,

    target_grade VARCHAR(100) DEFAULT NULL,

    preschool_name VARCHAR(255) DEFAULT NULL,

    -- ==========================
    -- SYSTEM STATUS
    -- ==========================

    status ENUM(
        'Active',
        'For Review',
        'On Hold',
        'Inactive'
    ) DEFAULT 'Active',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        ON UPDATE CURRENT_TIMESTAMP

);


-- ==========================================================
-- TABLE: FAMILY MEMBERS
-- Multiple family members can belong to one scholar
-- ==========================================================

CREATE TABLE family_members (

    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    scholar_id INT UNSIGNED NOT NULL,

    member_name VARCHAR(255) NOT NULL,

    relationship VARCHAR(100) DEFAULT NULL,

    age INT DEFAULT NULL,

    civil_status VARCHAR(50) DEFAULT NULL,

    gender VARCHAR(50) DEFAULT NULL,

    educational_attainment VARCHAR(255) DEFAULT NULL,

    occupation VARCHAR(255) DEFAULT NULL,

    source_of_income VARCHAR(255) DEFAULT NULL,

    remarks TEXT DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_family_scholar

        FOREIGN KEY (scholar_id)

        REFERENCES scholars(id)

        ON DELETE CASCADE

        ON UPDATE CASCADE

);


-- ==========================================================
-- TABLE: SUBJECTS
-- Multiple subjects can belong to one scholar
-- ==========================================================

CREATE TABLE subjects (

    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    scholar_id INT UNSIGNED NOT NULL,

    subject_name VARCHAR(255) NOT NULL,

    difficulty VARCHAR(100) DEFAULT NULL,

    remarks TEXT DEFAULT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_subject_scholar

        FOREIGN KEY (scholar_id)

        REFERENCES scholars(id)

        ON DELETE CASCADE

        ON UPDATE CASCADE

);


-- ==========================================================
-- TABLE: SCHOLAR INTERVENTIONS
-- Multiple interventions can belong to one scholar
-- ==========================================================

CREATE TABLE scholar_interventions (

    id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

    scholar_id INT UNSIGNED NOT NULL,

    intervention VARCHAR(255) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT fk_intervention_scholar

        FOREIGN KEY (scholar_id)

        REFERENCES scholars(id)

        ON DELETE CASCADE

        ON UPDATE CASCADE

);


-- ==========================================================
-- INDEXES
-- Improve searching and filtering
-- ==========================================================

CREATE INDEX idx_scholar_name
ON scholars(last_name, first_name);

CREATE INDEX idx_scholar_status
ON scholars(status);

CREATE INDEX idx_scholar_school
ON scholars(school_name);

CREATE INDEX idx_scholar_grade
ON scholars(grade_year);

CREATE INDEX idx_family_scholar
ON family_members(scholar_id);

CREATE INDEX idx_subject_scholar
ON subjects(scholar_id);

CREATE INDEX idx_intervention_scholar
ON scholar_interventions(scholar_id);