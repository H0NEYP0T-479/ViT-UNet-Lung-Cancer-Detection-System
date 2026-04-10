from flask import Flask
from flask_cors import CORS
from routes import register_routes

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}})

register_routes(app)

@app.route('/')
def index():
    return {"message": "Lung Cancer Detection API", "status": "running"}

if __name__ == '__main__':
    print("Starting Lung Cancer Detection API...")
    app.run(debug=True, host='0.0.0.0', port=5000)