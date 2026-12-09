-- MonitorWatch Central Server MySQL 8.0 Schema
-- Character set: utf8mb4 / utf8mb4_0900_ai_ci, InnoDB engine

CREATE DATABASE IF NOT EXISTS monitorwatch
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_0900_ai_ci;

USE monitorwatch;

CREATE TABLE IF NOT EXISTS computers (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  computer_uuid CHAR(36) NOT NULL,
  computer_name VARCHAR(128) NOT NULL,
  ip_address VARCHAR(64) NOT NULL DEFAULT '',
  mac_address VARCHAR(64) NOT NULL DEFAULT '',
  agent_version VARCHAR(32) NOT NULL DEFAULT '',
  active_username VARCHAR(128) NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'OFFLINE',
  registered_at DATETIME(6) NOT NULL,
  last_seen_at DATETIME(6) NOT NULL,
  last_heartbeat_at DATETIME(6) NULL,
  updated_at DATETIME(6) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_computers_uuid (computer_uuid),
  KEY idx_computers_status_heartbeat (status, last_heartbeat_at),
  KEY idx_computers_name (computer_name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS monitoring_events (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  event_uuid CHAR(36) NOT NULL,
  computer_id BIGINT UNSIGNED NOT NULL,
  event_type VARCHAR(48) NOT NULL,
  occurred_at DATETIME(6) NOT NULL,
  received_at DATETIME(6) NOT NULL,
  computer_username VARCHAR(128) NULL,
  software_name VARCHAR(255) NULL,
  software_version VARCHAR(128) NULL,
  software_install_date DATETIME(6) NULL,
  file_name VARCHAR(255) NULL,
  file_extension VARCHAR(32) NULL,
  file_size BIGINT UNSIGNED NULL,
  file_path VARCHAR(1024) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_monitoring_events_uuid (event_uuid),
  KEY idx_events_occurred (occurred_at DESC, id DESC),
  KEY idx_events_type_occurred (event_type, occurred_at DESC),
  KEY idx_events_computer_occurred (computer_id, occurred_at DESC),
  KEY idx_events_user_occurred (computer_username, occurred_at DESC),
  CONSTRAINT fk_events_computer
    FOREIGN KEY (computer_id) REFERENCES computers (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS installed_software (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  computer_id BIGINT UNSIGNED NOT NULL,
  software_name VARCHAR(255) NOT NULL,
  software_version VARCHAR(128) NOT NULL DEFAULT '',
  installed_by_username VARCHAR(128) NULL,
  install_date DATETIME(6) NULL,
  first_detected_at DATETIME(6) NOT NULL,
  last_detected_at DATETIME(6) NOT NULL,
  is_installed TINYINT(1) NOT NULL DEFAULT 1,
  uninstalled_at DATETIME(6) NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_installed_software_comp_name (computer_id, software_name),
  KEY idx_software_installed_detected (is_installed, last_detected_at DESC),
  KEY idx_software_name (software_name),
  CONSTRAINT fk_software_computer
    FOREIGN KEY (computer_id) REFERENCES computers (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS file_activities (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  event_uuid CHAR(36) NOT NULL,
  computer_id BIGINT UNSIGNED NOT NULL,
  computer_username VARCHAR(128) NULL,
  file_name VARCHAR(255) NOT NULL,
  file_extension VARCHAR(32) NOT NULL DEFAULT '',
  file_size BIGINT UNSIGNED NOT NULL DEFAULT 0,
  file_path VARCHAR(1024) NOT NULL,
  detected_at DATETIME(6) NOT NULL,
  PRIMARY KEY (id),
  UNIQUE KEY uq_file_activities_event_uuid (event_uuid),
  KEY idx_file_detected (detected_at DESC, id DESC),
  KEY idx_file_computer_detected (computer_id, detected_at DESC),
  KEY idx_file_ext_detected (file_extension, detected_at DESC),
  KEY idx_file_user_detected (computer_username, detected_at DESC),
  CONSTRAINT fk_files_computer
    FOREIGN KEY (computer_id) REFERENCES computers (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS user_sessions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  computer_id BIGINT UNSIGNED NOT NULL,
  username VARCHAR(128) NOT NULL,
  login_event_uuid CHAR(36) NOT NULL,
  logout_event_uuid CHAR(36) NULL,
  logged_in_at DATETIME(6) NOT NULL,
  logged_out_at DATETIME(6) NULL,
  end_reason VARCHAR(32) NULL,
  is_active TINYINT(1) NOT NULL DEFAULT 1,
  PRIMARY KEY (id),
  UNIQUE KEY uq_user_sessions_login_uuid (login_event_uuid),
  KEY idx_sessions_active (is_active, logged_in_at DESC),
  KEY idx_sessions_computer_login (computer_id, logged_in_at DESC),
  KEY idx_sessions_user_login (username, logged_in_at DESC),
  CONSTRAINT fk_sessions_computer
    FOREIGN KEY (computer_id) REFERENCES computers (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE TABLE IF NOT EXISTS agent_commands (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
  computer_id BIGINT UNSIGNED NOT NULL,
  command_type VARCHAR(64) NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
  created_at DATETIME(6) NOT NULL,
  acknowledged_at DATETIME(6) NULL,
  PRIMARY KEY (id),
  KEY idx_commands_computer_status (computer_id, status, id),
  CONSTRAINT fk_commands_computer
    FOREIGN KEY (computer_id) REFERENCES computers (id)
    ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;
