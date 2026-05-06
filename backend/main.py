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
    delete_game,
    reset_game,
    get_game_by_id,

)
from backend.riddles import return_question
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
    create_new_game(player_id)
    return json.dumps(get_latest_game(player_id))

@app.route("/riddle", methods=["GET"])
def riddle():
    question, correct_answer = return_question()
    return json.dumps({"question": question, "answer": correct_answer}, ensure_ascii=False)

@app.route("/save", methods=["POST"])
def save():
    data = request.get_json()
    save_game(data["game_id"], data["location"], data["co2_consumed"], data["airplane_budget"], data["total_points"])
    return json.dumps({"saved": True})

@app.route("/delete/<int:game_id>", methods=["DELETE"])
def delete_save(game_id):
    delete_game(game_id)
    return json.dumps({"deleted": True})

@app.route("/bot", methods=["GET"])
def bot():
    bot_correct = random() < 0.40
    return json.dumps({"correct": bot_correct})

@app.route("/result</int:game_id>", methods=["GET"])
def results(game_id):
    game = get_game_by_id(game_id)
    if game is None:
        return json.dumps({"error": "game not found"}), 404
    return json.dumps({"game_id": game_id, "total_points": game["total_points"],"co2_consumed": game["co2_consumed"]}, ensure_ascii=False)

@app.route("/reset/<int::game_id>", methods=["PUT"])
def reset(game_id):
    data = request.get_json()
    reset_game(game_id, dat["start_location"])
    return json.dumps({"reset": True})


if __name__ == "__main__":
    app.run(use_reloader=True, host="127.0.0.1", port=3000)
