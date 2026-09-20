import os

from flask import Flask, jsonify, render_template, request

app = Flask(__name__)

expenses = []
next_expense_id = 1


@app.get("/")
def home():
    return render_template("index.html")


@app.get("/expenses")
def get_expenses():
    return jsonify(expenses)


@app.get("/total")
def get_total():
    return jsonify({"total": sum(expense["amount"] for expense in expenses)})


@app.post("/add-expense")
def add_expense():
    global next_expense_id

    data = request.get_json(silent=True)
    if not data:
        return jsonify({"message": "Please send expense details."}), 400

    date = str(data.get("date", "")).strip()
    category = str(data.get("category", "")).strip()
    description = str(data.get("description", "")).strip()

    try:
        amount = float(data.get("amount"))
    except (TypeError, ValueError):
        return jsonify({"message": "Amount must be a number."}), 400

    if not date or not category or not description:
        return jsonify({"message": "Please complete every field."}), 400
    if amount <= 0:
        return jsonify({"message": "Amount must be greater than zero."}), 400

    expense = {
        "id": next_expense_id,
        "date": date,
        "category": category,
        "description": description,
        "amount": amount,
    }
    expenses.append(expense)
    next_expense_id += 1

    return jsonify({
        "message": "Expense added successfully.",
        "expense": expense,
        "total": sum(item["amount"] for item in expenses),
    }), 201


@app.delete("/expenses/<int:expense_id>")
def delete_expense(expense_id):
    expense = next((item for item in expenses if item["id"] == expense_id), None)
    if expense is None:
        return jsonify({"message": "Expense not found."}), 404

    expenses.remove(expense)
    return jsonify({
        "message": "Expense deleted successfully.",
        "total": sum(item["amount"] for item in expenses),
    })


if __name__ == "__main__":
   app.run(host="127.0.0.1", port=5000, debug=True)
