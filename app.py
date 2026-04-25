from flask import Flask, render_template
import os
from extensions import db, login_manager
from models import User, Group, Membership
from auth import auth_bp
from groups import groups_bp

app = Flask(__name__)
app.config['SECRET_KEY'] = 'your_secret_key_here'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///studygroup.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db.init_app(app)
login_manager.init_app(app)
login_manager.login_view = 'login'

app.register_blueprint(auth_bp)
app.register_blueprint(groups_bp)

@app.route('/')
def index():
    groups = Group.query.all()
    return render_template('index.html', groups=groups)

if __name__ == '__main__':
    with app.app_context():
        if not os.path.exists('studygroup.db'):
            db.create_all()
    app.run(debug=True)
