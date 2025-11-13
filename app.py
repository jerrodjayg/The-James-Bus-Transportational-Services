#!/usr/bin/env python3
"""
Bus Security System Web Application
Validates V numbers and guest count
"""

from flask import Flask, render_template, request, redirect, url_for, session, flash, jsonify
from bus_security import BusSecuritySystem
from bus_stops import bus_manager

app = Flask(__name__)
app.secret_key = 'your-secret-key-change-this-in-production'

system = BusSecuritySystem()


@app.route('/')
def index():
    """Main page with bus information"""
    return render_template('index.html')


@app.route('/book', methods=['GET', 'POST'])
def book_ride():
    """Book a ride - handles V number and guest validation"""
    if request.method == 'GET':
        return render_template('book_ride.html', step='v_number')
    
    # Handle POST requests
    step = request.form.get('step', 'v_number')
    
    if step == 'v_number':
        v_number = request.form.get('v_number', '').strip()
        
        # Validate V number
        if not system.validate_v_number(v_number):
            flash('cannot enter the bus!', 'error')
            return render_template('book_ride.html', step='v_number', v_number=v_number)
        
        # Store V number in session
        session['v_number'] = v_number.upper()
        return render_template('book_ride.html', step='guest_count', v_number=session['v_number'])
    
    elif step == 'guest_count':
        guest_count_input = request.form.get('guest_count', '').strip()
        
        # Validate guest count
        if not system.validate_guest_count(guest_count_input):
            flash('cannot enter the bus!', 'error')
            return render_template('book_ride.html', step='guest_count', 
                                 v_number=session.get('v_number', ''), 
                                 guest_count=guest_count_input)
        
        guest_count = int(guest_count_input)
        session['guest_count'] = guest_count
        
        # If bringing a guest, ask for guest name
        if guest_count == 1:
            return render_template('book_ride.html', step='guest_name', 
                                 v_number=session.get('v_number', ''), 
                                 guest_count=guest_count)
        else:
            # No guest, proceed to success
            return redirect(url_for('success'))
    
    elif step == 'guest_name':
        guest_name = request.form.get('guest_name', '').strip()
        
        if not guest_name:
            flash('cannot enter the bus!', 'error')
            return render_template('book_ride.html', step='guest_name', 
                                 v_number=session.get('v_number', ''), 
                                 guest_count=session.get('guest_count', 1))
        
        session['guest_name'] = guest_name
        return redirect(url_for('success'))
    
    return redirect(url_for('book_ride'))


@app.route('/success')
def success():
    """Success page after successful validation"""
    v_number = session.get('v_number', '')
    guest_count = session.get('guest_count', 0)
    guest_name = session.get('guest_name', '')
    
    # Clear session
    session.clear()
    
    return render_template('success.html', v_number=v_number, 
                         guest_count=guest_count, guest_name=guest_name)


@app.route('/api/bus-status')
def bus_status():
    """API endpoint to get current bus status"""
    status = bus_manager.get_current_status()
    return jsonify(status)


if __name__ == '__main__':
    app.run(debug=True)

