from .predict_routes import predict_bp
from .train_routes   import train_bp
from .upload_routes  import upload_bp

def register_routes(app):
    app.register_blueprint(predict_bp, url_prefix='/api')
    app.register_blueprint(train_bp,   url_prefix='/api')
    app.register_blueprint(upload_bp,  url_prefix='/api')