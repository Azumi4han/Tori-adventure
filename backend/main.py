import random
import json
from flask import Flask, request
from flask_cors import CORS
from backend.flight_db import (
    create_or_login_player,
    create_new_game,
    initialize_db,
    airport_name,
    airport_ident,
    get_player_id,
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

# How many saves can be created
MAX_SAVES = 3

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
    if get_save_count(player_id) >= MAX_SAVES:
        return json.dumps({"error": "slot_limit_reached", "max": MAX_SAVES}), 409
    data = request.get_json(silent=True) or {}
    flights = int(data.get("flights", 5))
    create_new_game(player_id, flights=flights)
    return json.dumps(get_latest_game(player_id))


@app.route("/riddle", methods=["GET"])
def riddle():
    question, correct_answer = return_question()
    return json.dumps({"question": question, "answer": correct_answer}, ensure_ascii=False)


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
    bot_correct = random.random() < 0.60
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

@app.route("/hint", methods=["POST"])
def hint():
    data = request.get.json()
    game_id = data["game_id"]
    game = get_game_by_id(game_id)
    if game is None:
        return json.dumps({"Error": "game not found"}), 404
    if game["co2:consumed"] // 10 < 50:
        return json.dumps({"error": "not enough coins"}), 400
    save_game(game_id, game["location"], game["co2_consumed"] + 500, game["airplane_budget"], game["total_points"])
    return json.dumps({"hint": True})

if __name__ == "__main__":
    app.run(use_reloader=True, host="127.0.0.1", port=8000)

