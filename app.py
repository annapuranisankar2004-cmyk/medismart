from flask import Flask, request, jsonify
from flask_sqlalchemy import SQLAlchemy
from flask_cors import CORS
import datetime
import os
import random
import string
from twilio.rest import Client

app = Flask(__name__)
CORS(app, resources={r"/api/*": {"origins": "*"}}, supports_credentials=True)

# Database Configuration
basedir = os.path.abspath(os.path.dirname(__file__))
app.config['SQLALCHEMY_DATABASE_URI'] = 'sqlite:///' + os.path.join(basedir, 'medsmart.db')
app.config['SQLALCHEMY_TRACK_MODIFICATIONS'] = False
db = SQLAlchemy(app)

# --- TWILIO CONFIGURATION ---
# Sign up at twilio.com to get these credentials
TWILIO_ACCOUNT_SID = os.environ.get('TWILIO_ACCOUNT_SID', 'YOUR_SID_HERE')
TWILIO_AUTH_TOKEN = os.environ.get('TWILIO_AUTH_TOKEN', 'YOUR_TOKEN_HERE')
TWILIO_PHONE_NUMBER = os.environ.get('TWILIO_PHONE_NUMBER', 'YOUR_TWILIO_NUMBER_HERE')

def send_otp_sms(to_number, otp_code):
    """Sends OTP via Twilio. Requires valid credentials."""
    if 'YOUR_SID_HERE' in TWILIO_ACCOUNT_SID:
        print(f"DEBUG: Real SMS not sent (Missing Credentials). OTP for {to_number} is: {otp_code}")
        return True
    
    try:
        client = Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN)
        message = client.messages.create(
            body=f"Your SmartMed verification code is: {otp_code}. Do not share this with anyone.",
            from_=TWILIO_PHONE_NUMBER,
            to=to_number
        )
        print(f"SMS Sent SID: {message.sid}")
        return True
    except Exception as e:
        print(f"Twilio Error: {str(e)}")
        return False

# --- SQL DATABASE MODELS ---

class User(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(100), nullable=False)
    age = db.Column(db.Integer)
    phone = db.Column(db.String(20), unique=True)
    email = db.Column(db.String(100), unique=True)
    is_verified = db.Column(db.Boolean, default=False)
    current_otp = db.Column(db.String(6))
    otp_expiry = db.Column(db.DateTime)
    created_at = db.Column(db.DateTime, default=datetime.datetime.utcnow)

class Medication(db.Model):
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('user.id'))
    name = db.Column(db.String(100), nullable=False)
    dosage = db.Column(db.String(50))
    frequency = db.Column(db.String(50))
    instructions = db.Column(db.Text)
    times = db.Column(db.String(200)) # Comma separated
    remaining_pills = db.Column(db.Integer)
    total_pills = db.Column(db.Integer)
    category = db.Column(db.String(50))

# Initialize Database
with app.app_context():
    db.create_all()

# --- API ENDPOINTS ---

@app.route('/api/health', methods=['GET'])
def health_check():
    return jsonify({"status": "healthy", "server": "Python Flask"}), 200

@app.route('/api/register', methods=['POST'])
def register():
    data = request.json
    if not data or not data.get('phone'):
        return jsonify({"status": "error", "message": "Phone number is required"}), 400
        
    try:
        phone = data.get('phone')
        user = User.query.filter_by(phone=phone).first()
        
        # Generate 4-digit OTP
        otp_code = ''.join(random.choices(string.digits, k=4))
        expiry = datetime.datetime.utcnow() + datetime.timedelta(minutes=10)

        if not user:
            age_val = int(data.get('age', 0)) if data.get('age') else 0
            user = User(
                name=data.get('name'),
                age=age_val,
                phone=phone,
                email=data.get('email'),
                current_otp=otp_code,
                otp_expiry=expiry
            )
            db.session.add(user)
        else:
            # Update existing user with new OTP
            user.current_otp = otp_code
            user.otp_expiry = expiry
            user.name = data.get('name', user.name)
            user.age = int(data.get('age', user.age))
            user.email = data.get('email', user.email)
        
        db.session.commit()
        
        # Trigger SMS
        sms_sent = send_otp_sms(phone, otp_code)
        
        return jsonify({
            "status": "success", 
            "message": "OTP Sent Successfully" if sms_sent else "User registered (Check logs for OTP)", 
            "user_id": user.id,
            "sms_gateway": "Twilio" if 'YOUR_SID_HERE' not in TWILIO_ACCOUNT_SID else "Mock"
        }), 200
    except Exception as e:
        db.session.rollback()
        print(f"Registration Error: {str(e)}")
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/verify', methods=['POST'])
def verify():
    data = request.json
    try:
        user_id = data.get('user_id')
        otp_input = data.get('otp')
        
        user = User.query.get(user_id)
        if not user:
            return jsonify({"status": "error", "message": "User not found"}), 404
            
        # Verify OTP
        if user.current_otp == otp_input:
            # Optional: Check expiry
            if user.otp_expiry < datetime.datetime.utcnow():
                return jsonify({"status": "error", "message": "OTP Expired"}), 400
                
            user.is_verified = True
            user.current_otp = None # Clear OTP after use
            db.session.commit()
            
            return jsonify({
                "status": "success", 
                "user": {
                    "name": user.name,
                    "age": user.age,
                    "phone": user.phone,
                    "email": user.email
                }
            }), 200
        else:
            return jsonify({"status": "error", "message": "Invalid OTP Code"}), 400
            
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

@app.route('/api/medications', methods=['GET', 'POST'])
def manage_medications():
    try:
        if request.method == 'GET':
            meds = Medication.query.all()
            return jsonify([{
                "id": str(m.id),
                "name": m.name,
                "dosage": m.dosage,
                "time": m.times.split(',') if m.times else [],
                "frequency": m.frequency,
                "instructions": m.instructions,
                "remainingPills": m.remaining_pills,
                "totalPills": m.total_pills,
                "category": m.category
            } for m in meds])
        
        if request.method == 'POST':
            data = request.json
            new_med = Medication(
                name=data.get('name'),
                dosage=data.get('dosage'),
                frequency=data.get('frequency'),
                instructions=data.get('instructions'),
                times=",".join(data.get('time', [])),
                remaining_pills=data.get('totalPills', 30),
                total_pills=data.get('totalPills', 30),
                category=data.get('category', 'Other')
            )
            db.session.add(new_med)
            db.session.commit()
            return jsonify({"status": "success", "id": str(new_med.id)}), 201
    except Exception as e:
        return jsonify({"status": "error", "message": str(e)}), 500

if __name__ == '__main__':
    app.run(debug=True, port=5000, host='0.0.0.0')