import random
import json
from geopy.distance import geodesic
from flask import Flask, request
from flask_cors import CORS
from backend.flight_db import (
    create_or_login_player,
    create_new_game,
    initialize_db,
    airport_name,
    set_current_riddle,
    airport_ident,
    get_player_id,
    get_airport_coords,
    save_game,
    get_latest_game,
    get_loaded_games,
    get_save_count,
    delete_game,
    delete_player,
    reset_game,
    get_game_by_id,

)
from backend.riddles import return_question


GAME_CONFIG = {
    "riddle_seconds": 18,
    "points_correct": 100,
    "fuel_per_round": 500,
    "fuel_per_distance": 0.5,
    "lumi_accuracy": 0.3, # 0.6 is too smart
    "max_saves": 3,
}

app = Flask(__name__)
cors = CORS(app)
app.config["CORS_HEADERS"] = "Content-Type"
initialize_db()


@app.route("/login", methods=["POST"])
def login():
    data = request.get_json()
    username = data["username"]
    password = data["password"]
    result = create_or_login_player(username, password)
    player_id = get_player_id(username)

    if result is None:
        return json.dumps({"error": "wrong password"}), 401
    if player_id is None:
        return json.dumps({"error": "user not found"}), 404
    
    game = get_latest_game(player_id)
    return json.dumps({"player_id": player_id, "new_player": result, "game": game}, ensure_ascii=False)


@app.route("/saves/<int:player_id>", methods=["GET"])
def get_saves(player_id):
    saves = get_loaded_games(player_id)
    return json.dumps(saves)


@app.route("/new-game/<int:player_id>", methods=["POST"])
def new_game(player_id):
    if get_save_count(player_id) >= GAME_CONFIG['max_saves']:
        return json.dumps({"error": "slot_limit_reached", "max": GAME_CONFIG['max_saves']}), 409
    data = request.get_json(silent=True) or {}
    flights = int(data.get("flights", 5))
    create_new_game(player_id, flights=flights)
    return json.dumps(get_latest_game(player_id))


@app.route("/riddle", methods=["GET"])
def riddle():
    game_id = request.args.get("game_id", type=int)
    if not game_id:
        return json.dumps({"error": "game_id required"}), 400

    game = get_game_by_id(game_id)
    # print(f"GAME: {game}")
    if game.get("current_riddle_answer") and game.get("current_riddle_question"):
        return json.dumps({"question": game["current_riddle_question"]}, ensure_ascii=False)

    current_location = game["location"] if game else None
    current_ident = airport_ident(current_location) if current_location else None
    print(f"current_location={current_location}, current_ident={current_ident}")

    question, correct_answer = return_question()
    correct_ident = airport_ident(correct_answer)

    while correct_ident == current_ident or correct_ident is None:
        question, correct_answer = return_question()
        correct_ident = airport_ident(correct_answer)

    set_current_riddle(game_id, question, correct_ident)
    return json.dumps({"question": question}, ensure_ascii=False)


@app.route("/save", methods=["POST"])
def save():
    data = request.get_json()
    save_game(
        data["game_id"],
        data["location"],
        data["co2_consumed"],
        data["airplane_budget"],
        data["total_points"],
        int(data.get("bot_points", 0)),
    )
    return json.dumps({"saved": True})


@app.route("/delete/<int:game_id>", methods=["DELETE"])
def delete_save(game_id):
    delete_game(game_id)
    return json.dumps({"deleted": True})

@app.route("/bot", methods=["GET"])
def bot():
    bot_correct = random.random() < GAME_CONFIG['lumi_accuracy']
    return json.dumps({"correct": bot_correct})

@app.route("/result/<int:game_id>", methods=["GET"])
def results(game_id):
    game = get_game_by_id(game_id)
    if game is None:
        return json.dumps({"error": "game not found"}), 404
    return json.dumps({"game_id": game_id, "total_points": game["total_points"],"co2_consumed": game["co2_consumed"]}, ensure_ascii=False)

@app.route("/reset/<int:game_id>", methods=["PUT"])
def reset(game_id):
    data = request.get_json()
    reset_game(game_id, data["start_location"])
    return json.dumps({"reset": True})

@app.route("/player/<int:player_id>", methods=["DELETE"])
def delete_player_route(player_id):
    delete_player(player_id)
    return json.dumps({"deleted": True})


# Returns a hint 
@app.route("/hint", methods=["POST"])
def hint():
    data = request.get_json()
    game_id = data["game_id"]
    game = get_game_by_id(game_id)
    if game is None:
        return json.dumps({"error": "game not found"}), 404
    if game["co2_consumed"] // 10 < 50:
        return json.dumps({"error": "not enough coins"}), 400

    correct_ident = game.get("current_riddle_answer")

    if not correct_ident:
        current_ident = airport_ident(game["location"]) if game["location"] else None
        question, correct_answer = return_question()
        correct_ident = airport_ident(correct_answer)
        while correct_ident == current_ident or correct_ident is None:
            question, correct_answer = return_question()
            correct_ident = airport_ident(correct_answer)
        set_current_riddle(game_id, question, correct_ident)

    correct_name = airport_name(correct_ident)

    save_game(game_id, game["location"], game["co2_consumed"] + 500,
              game["airplane_budget"], game["total_points"], game["bot_points"])
    return json.dumps({"hint": True, "answer": correct_name})

# Game config
@app.route("/config", methods=["GET"])
def config():
    return json.dumps(GAME_CONFIG) 

@app.route("/airports", methods=["GET"])
def airports():
    from backend.flight_db import get_all_airports
    return json.dumps(get_all_airports(), ensure_ascii=False)

@app.route("/submit-turn", methods=["POST"])
def submit_turn():
    data = request.get_json() or {}
    game_id = data.get("game_id")
    answer_name = data.get("answer_name")

    if not game_id:
        return json.dumps({"error": "game_id required"}), 400

    game = get_game_by_id(game_id)
    print(f"game_id={game_id}, current_riddle_answer={game.get('current_riddle_answer')}")
    
    correct_ident = game.get("current_riddle_answer")
    if not correct_ident:
        return json.dumps({"error": "no active riddle"}), 400

    answer_ident = airport_ident(answer_name) if answer_name else None
    correct = answer_ident is not None and answer_ident == correct_ident

    fuel_cost = GAME_CONFIG["fuel_per_round"]
    points_delta = 0
    distance_km = 0.0

    if answer_ident is None:
        points_delta = -50
        fuel_cost += 100
    elif correct:
        points_delta = GAME_CONFIG["points_correct"]
    else:
        chosen_coords = get_airport_coords(answer_ident)
        correct_coords = get_airport_coords(correct_ident)

        if chosen_coords and correct_coords:
            distance_km = geodesic(chosen_coords, correct_coords).km
            points_delta = -round(distance_km / GAME_CONFIG["points_correct"] * 10)
            fuel_cost += round(distance_km * GAME_CONFIG["fuel_per_distance"])

    bot_correct = random.random() < GAME_CONFIG["lumi_accuracy"]
    bot_points = GAME_CONFIG["points_correct"] if bot_correct else 0

    new_location = game["location"]
    if correct_ident:
        new_location = airport_name(correct_ident)

    print(f"answer_name={answer_name}, answer_ident={answer_ident}, correct_ident={correct_ident}, correct={correct}, distance_km={distance_km}, points_delta={points_delta}, fuel_cost={fuel_cost}")

    save_game(
        game_id,
        new_location,
        game["co2_consumed"] + fuel_cost,
        game["airplane_budget"],
        (game.get("bot_points") or 0) + bot_points,
        game["total_points"] + points_delta,
    )

    set_current_riddle(game_id, None, None)

    return json.dumps({
        "correct": correct,
        "player_points": points_delta,
        "bot_points": bot_points,
        "fuel_cost": fuel_cost,
        "distance_km": round(distance_km, 2),
        "location": new_location,
    }, ensure_ascii=False)

if __name__ == "__main__":
    app.run(use_reloader=True, host="127.0.0.1", port=8000)