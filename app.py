import os
from flask import Flask, render_template, request, redirect, url_for, flash, session, jsonify
from flask_sqlalchemy import SQLAlchemy
from werkzeug.security import generate_password_hash, check_password_hash

app = Flask(__name__,
            template_folder=os.path.join(os.path.dirname(__file__), 'templates'),
            static_folder=os.path.join(os.path.dirname(__file__), 'static'))

app.secret_key = 'freshmart_secret_2025'
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///freshmart.db'
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False

db = SQLAlchemy(app)

# ── MODELS ──────────────────────────────────────────────────
class User(db.Model):
    id       = db.Column(db.Integer, primary_key=True)
    username = db.Column(db.String(80), unique=True, nullable=False)
    email    = db.Column(db.String(120), unique=True, nullable=False)
    phone    = db.Column(db.String(20), nullable=True)
    password = db.Column(db.String(200), nullable=False)
    orders   = db.relationship('Order', backref='user', lazy=True)

class Order(db.Model):
    id         = db.Column(db.Integer, primary_key=True)
    user_id    = db.Column(db.Integer, db.ForeignKey('user.id'), nullable=False)
    items      = db.Column(db.Text, nullable=False)   # JSON string
    total      = db.Column(db.Float, nullable=False)
    address    = db.Column(db.String(300), nullable=False)
    status     = db.Column(db.String(50), default='Order Placed')
    created_at = db.Column(db.DateTime, default=db.func.now())

# ── ROUTES ──────────────────────────────────────────────────

@app.route('/')
def index():
    return render_template('index.html', username=session.get('username'))

# ── REGISTER ──
@app.route('/register', methods=['GET', 'POST'])
def register():
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        email    = request.form.get('email', '').strip()
        phone    = request.form.get('phone', '').strip()
        password = request.form.get('password', '')
        confirm  = request.form.get('confirm_password', '')

        # Validation
        if not username or not email or not password:
            flash('All fields are required.', 'error')
            return redirect(url_for('register'))

        if password != confirm:
            flash('Passwords do not match.', 'error')
            return redirect(url_for('register'))

        if User.query.filter_by(username=username).first():
            flash('Username already taken. Try another.', 'error')
            return redirect(url_for('register'))

        if User.query.filter_by(email=email).first():
            flash('Email already registered. Please log in.', 'error')
            return redirect(url_for('register'))

        # Save to DB
        new_user = User(
            username = username,
            email    = email,
            phone    = phone,
            password = generate_password_hash(password)
        )
        db.session.add(new_user)
        db.session.commit()

        flash('Account created successfully! Please log in.', 'success')
        return redirect(url_for('login'))

    return render_template('register.html')

# ── LOGIN ──
@app.route('/login', methods=['GET', 'POST'])
def login():
    if request.method == 'POST':
        username = request.form.get('username', '').strip()
        password = request.form.get('password', '')

        user = User.query.filter_by(username=username).first()

        if not user or not check_password_hash(user.password, password):
            flash('Invalid username or password.', 'error')
            return redirect(url_for('login'))

        session['username'] = username
        session['user_id']  = user.id
        flash(f'Welcome back, {username}! 🎉', 'success')
        return redirect(url_for('index'))

    return render_template('login.html')

# ── LOGOUT ──
@app.route('/logout')
def logout():
    session.clear()
    flash('Logged out successfully.', 'success')
    return redirect(url_for('index'))

# ── CHECKOUT ──
@app.route('/checkout', methods=['GET', 'POST'])
def checkout():
    if 'username' not in session:
        flash('Please log in to checkout.', 'error')
        return redirect(url_for('login'))

    if request.method == 'POST':
        import json
        items   = request.form.get('items', '[]')
        total   = request.form.get('total', '0')
        address = request.form.get('address', '').strip()
        city    = request.form.get('city', '').strip()
        pincode = request.form.get('pincode', '').strip()

        if not address or not city or not pincode:
            flash('Please fill in your complete delivery address.', 'error')
            return redirect(url_for('checkout'))

        full_address = f"{address}, {city} - {pincode}"

        new_order = Order(
            user_id = session['user_id'],
            items   = items,
            total   = float(total),
            address = full_address,
            status  = 'Order Placed'
        )
        db.session.add(new_order)
        db.session.commit()

        return redirect(url_for('order_confirmed', order_id=new_order.id))

    return render_template('checkout.html', username=session.get('username'))

# ── ORDER CONFIRMED ──
@app.route('/order-confirmed/<int:order_id>')
def order_confirmed(order_id):
    if 'username' not in session:
        return redirect(url_for('login'))

    order = Order.query.get_or_404(order_id)
    import json
    items = json.loads(order.items)
    return render_template('order_confirmed.html',
                           order=order,
                           items=items,
                           username=session.get('username'))

# ── INIT DB ──
with app.app_context():
    db.create_all()

if __name__ == '__main__':
    app.run(debug=True)