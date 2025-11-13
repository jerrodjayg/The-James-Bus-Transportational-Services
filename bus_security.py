#!/usr/bin/env python3
"""
Bus Security System
Validates V numbers and guest count
"""


class BusSecuritySystem:
    def __init__(self):
        pass
    
    def validate_v_number(self, v_number):
        """
        Validates V number:
        - Must contain 'V' (case-insensitive)
        - Must be exactly 9 characters
        """
        if not v_number:
            return False
        
        v_number = v_number.strip().upper()
        
        # Check if it contains 'V'
        if 'V' not in v_number:
            return False
        
        # Check if it's exactly 8 characters
        if len(v_number) != 9:
            return False
        
        # Check if it's alphanumeric (optional, but seems reasonable)
        if not v_number.isalnum():
            return False
        
        return True
    
    def validate_guest_count(self, guest_count):
        """
        Validates guest count:
        - Students can bring maximum 1 guest
        """
        try:
            count = int(guest_count)
            return count <= 1
        except ValueError:
            return False


def main():
    """Main command-line interface"""
    system = BusSecuritySystem()
    
    print("=" * 50)
    print("Bus Security System")
    print("=" * 50)
    print()
    
    # Prompt for V number
    v_number = input("What is your V number? ").strip()
    
    # Validate V number
    if not system.validate_v_number(v_number):
        print("cannot enter the bus!")
        return
    
    v_number = v_number.upper()
    
    # Prompt for guest count
    guest_count_input = input("How many guests are you bringing? ").strip()
    
    # Validate guest count
    if not system.validate_guest_count(guest_count_input):
        print("cannot enter the bus!")
        return
    
    guest_count = int(guest_count_input)
    
    # If bringing a guest, ask for guest name
    if guest_count == 1:
        guest_name = input("What is the name of the guest? ").strip()
        if not guest_name:
            print("cannot enter the bus!")
            return
    
    print()
    print("Welcome to the bus enjoy your ride")
    print()


if __name__ == "__main__":
    main()

