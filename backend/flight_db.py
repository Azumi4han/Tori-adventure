from .connect import get_connection


def initialize_db():
    conn = get_connection()
    cursor = conn.cursor()

    # PLAYER TABLE
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS player (
            id INT AUTO_INCREMENT PRIMARY KEY,
            username VARCHAR(255) NOT NULL UNIQUE,
            password VARCHAR(255)
        )
    """)

    # add password if missing
    cursor.execute("""
        SELECT COUNT(*) FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'player'
          AND COLUMN_NAME = 'password'
    """)
    if cursor.fetchone()[0] == 0:
        cursor.execute("ALTER TABLE player ADD COLUMN password VARCHAR(255)")

    # GAME TABLE (check the db_table.drawio)
    cursor.execute("""
        CREATE TABLE IF NOT EXISTS game (
            id INT AUTO_INCREMENT PRIMARY KEY,
            co2_consumed FLOAT DEFAULT 0,
            co2_budget FLOAT DEFAULT 10000,
            screen_name VARCHAR(255),
            location VARCHAR(255),
            total_points INT DEFAULT 0,
            bot_points INT DEFAULT 0,
            airplane_budget INT DEFAULT 3,
            last_played DATETIME DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
            player_id INT,
            CONSTRAINT fk_game_player FOREIGN KEY (player_id) REFERENCES player(id)
        )
    """)

    # check + add bot_points
    cursor.execute("""
        SELECT COUNT(*) FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'game'
          AND COLUMN_NAME = 'bot_points'
    """)
    if cursor.fetchone()[0] == 0:
        cursor.execute("ALTER TABLE game ADD COLUMN bot_points INT DEFAULT 0")

    # current riddle question
    cursor.execute("""
        SELECT COUNT(*) FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'game'
          AND COLUMN_NAME = 'current_riddle_question'
    """)
    if cursor.fetchone()[0] == 0:
        cursor.execute("ALTER TABLE game ADD COLUMN current_riddle_question TEXT")

    # current riddle answer
    cursor.execute("""
        SELECT COUNT(*) FROM information_schema.COLUMNS
        WHERE TABLE_SCHEMA = DATABASE()
          AND TABLE_NAME = 'game'
          AND COLUMN_NAME = 'current_riddle_answer'
    """)
    if cursor.fetchone()[0] == 0:
        cursor.execute("ALTER TABLE game ADD COLUMN current_riddle_answer VARCHAR(255)")

    conn.commit()
    cursor.close()
    conn.close()

def create_or_login_player(username, password):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT id FROM player WHERE username = %s AND password = %s", (username, password))
    if cursor.fetchone():
        cursor.close()
        conn.close()
        return False
    cursor.execute("SELECT id FROM player WHERE username = %s", (username,))
    if cursor.fetchone():
        cursor.close()
        conn.close()
        return None

    cursor.execute("INSERT INTO player (username, password) VALUES (%s, %s)", (username, password))
    conn.commit()
    cursor.close()
    conn.close()
    return True


def reset_game(game_id, start_location, flights=5):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute(
        """
        UPDATE game
        SET co2_consumed = 0,
            co2_budget = 10000,
            airplane_budget = %s,
            total_points = 0,
            bot_points = 0,
            location = %s
        WHERE id = %s
        """,
        (flights, start_location, game_id),
    )
    conn.commit()
    cursor.close()
    conn.close()

def create_new_game(player_id, flights=5):
    conn = get_connection()
    cursor = conn.cursor()
    cursor.execute("SELECT ident FROM airport WHERE name = 'Helsinki Vantaa Airport'")
    start_ident = cursor.fetchone()[0]
    start_location = airport_name(start_ident)
    cursor.execute(
        """
        INSERT INTO game (co2_consumed, co2_budget, airplane_budget, total_points, location, player_id)
        VALUES (0, 10000, %s, 0, %s, %s)
        """,
        (flights, start_location, player_id),
    )
    conn.commit()
    cursor.close()
    conn.close()

def get_player_id(username):
    """Get the player by username"""
    conn = get_connection()
    cur  = conn.cursor()
    cur.execute("SELECT id FROM player WHERE username = %s", (username,))
    row = cur.fetchone()
    cur.close()
    return row[0] if row else None

def _row_to_dict(row):
    return {
        "id": row.id,
        "co2_consumed": row.co2_consumed,
        "co2_budget": row.co2_budget,
        "airplane_budget": row.airplane_budget,
        "total_points": row.total_points,
        "bot_points": getattr(row, "bot_points", 0),
        "location": row.location,
        "last_played": row.last_played.isoformat() if row.last_played else None,
        "current_riddle_question": getattr(row, "current_riddle_question", None),  # add this
    }


def get_latest_game(player_id):
    """Get the latest game by player id"""
    conn = get_connection()
    cur  = conn.cursor(named_tuple=True)
    cur.execute(
        "SELECT id, co2_consumed, co2_budget, airplane_budget, total_points, bot_points, location, last_played "
        "FROM game WHERE player_id = %s ORDER BY id DESC LIMIT 1",
        (player_id,),
    )
    row = cur.fetchone()
    cur.close()
    conn.close()
    return _row_to_dict(row) if row else None


def get_save_count(player_id):
    """Number of saves a player currently has."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("SELECT COUNT(*) FROM game WHERE player_id = %s", (player_id,))
    count = cur.fetchone()[0]
    cur.close()
    conn.close()
    return count

# Keep track what is current riddle
def set_current_riddle(game_id, question, answer_ident):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        UPDATE game
        SET current_riddle_question = %s,
            current_riddle_answer = %s
        WHERE id = %s
        """,
        (question, answer_ident, game_id),
    )
    conn.commit()
    cur.close()
    conn.close()

# Get current riddle from db
def get_current_riddle(game_id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT current_riddle_question, current_riddle_answer FROM game WHERE id = %s",
        (game_id,),
    )
    row = cur.fetchone()
    cur.close()
    conn.close()
    if not row:
        return None
    return {"question": row[0], "answer": row[1]}

# get airport coords
def get_airport_coords(ident):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT latitude, longitude FROM airport WHERE ident = %s",
        (ident,),
    )
    row = cur.fetchone()
    cur.close()
    conn.close()
    if not row:
        return None
    return (float(row[0]), float(row[1]))

def save_game(game_id, location, co2_consumed, airplane_budget, total_points, bot_points=0):
    """Save game according to the table.png"""
    conn = get_connection()
    cur  = conn.cursor()
    cur.execute(
        "UPDATE game SET location=%s, co2_consumed=%s, airplane_budget=%s, total_points=%s, bot_points=%s WHERE id=%s",
        (location, co2_consumed, airplane_budget, total_points, bot_points, game_id),
    )
    conn.commit()
    cur.close()
    conn.close()

def airport_ident(name):
    """Get airport ident by the airport name"""
    conn = get_connection()
    cur  = conn.cursor()
    cur.execute("SELECT ident FROM airport WHERE name = %s", (name,))
    row = cur.fetchone()
    cur.close()
    return row[0] if row else None

def airport_name(ident):
    """Get airport name by the airport ident"""
    conn = get_connection()
    cur  = conn.cursor()
    cur.execute("SELECT name FROM airport WHERE ident = %s", (ident,))
    row = cur.fetchone()
    cur.close()
    return row[0] if row else ident

def get_loaded_games(player_id):
    """this gets the 3 game saves for the player"""
    conn = get_connection()
    cur = conn.cursor(named_tuple=True)
    cur.execute(
        "SELECT id, co2_consumed, co2_budget, airplane_budget, total_points, "
        "bot_points, location, last_played, current_riddle_question "  # add field
        "FROM game WHERE player_id = %s ORDER BY id DESC LIMIT 3",
        (player_id,),
    )
    rows = cur.fetchall()
    cur.close()
    conn.close()
    return [_row_to_dict(r) for r in rows]

def delete_game(game_id):
    """Delete a save slot"""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM game WHERE id = %s", (game_id,))
    conn.commit()
    cur.close()

def get_game_by_id(game_id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        "SELECT id, co2_consumed, co2_budget, airplane_budget, total_points, location "
        "FROM game WHERE id = %s",
        (game_id,),
    )
    row = cur.fetchone()
    cur.close()
    conn.close()
    if row:
        return {"id": row[0], "co2_consumed": row[1], "co2_budget": row[2], "airplane_budget": row[3], "total_points": row[4], "location": row[5]}
    return None


def delete_player(player_id):
    """Delete a player and every save attached to them."""
    conn = get_connection()
    cur = conn.cursor()
    cur.execute("DELETE FROM game WHERE player_id = %s", (player_id,))
    cur.execute("DELETE FROM player WHERE id = %s", (player_id,))
    conn.commit()
    cur.close()
    conn.close()


def airport_ident(name):
    """Get airport ident by the airport name"""
    conn = get_connection()
    cur  = conn.cursor()
    cur.execute("SELECT ident FROM airport WHERE name = %s", (name,))
    row = cur.fetchone()
    cur.close()
    return row[0] if row else None

def get_game_by_id(game_id):
    conn = get_connection()
    cur = conn.cursor()
    cur.execute(
        """
        SELECT id, co2_consumed, co2_budget, airplane_budget, total_points,
               bot_points, location, current_riddle_answer
        FROM game WHERE id = %s
        """,
        (game_id,),
    )
    row = cur.fetchone()
    cur.close()
    conn.close()
    if row:
        return {
            "id": row[0],
            "co2_consumed": row[1],
            "co2_budget": row[2],
            "airplane_budget": row[3],
            "total_points": row[4],
            "bot_points": row[5],
            "location": row[6],
            "current_riddle_answer": row[7],
        }
    return None