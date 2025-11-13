#!/usr/bin/env python3
"""
Bus Stop Manager
Manages the bus stop cycle and timing
"""

from datetime import datetime


class BusStopManager:
    def __init__(self):
        # Bus stops in order
        self.stops = [
            "The James",
            "James Cabell Library",
            "Monroe",
            "The commons",
            "NPC",
            "Siegle Center"
        ]
        
        # Timing in seconds
        self.stop_duration = 10  # 10 seconds at each stop
        self.driving_duration = 5  # 5 seconds driving between stops
        
        # Cycle state
        self.current_stop_index = 0
        self.is_driving = False
        self.cycle_start_time = datetime.now()
        self.cycle_phase_start = datetime.now()
    
    def get_current_status(self):
        """
        Returns the current stop status
        Returns: dict with current_stop, next_stop, time_remaining, is_driving
        """
        now = datetime.now()
        elapsed = (now - self.cycle_phase_start).total_seconds()
        
        # Determine current phase and handle transitions
        if self.is_driving:
            # Currently driving
            time_remaining = self.driving_duration - elapsed
            if time_remaining <= 0:
                # Move to next stop
                self.current_stop_index = (self.current_stop_index + 1) % len(self.stops)
                self.is_driving = False
                self.cycle_phase_start = now
                elapsed = 0
                time_remaining = self.stop_duration
        
        else:
            # Currently at a stop
            time_remaining = self.stop_duration - elapsed
            if time_remaining <= 0:
                # Start driving
                self.is_driving = True
                self.cycle_phase_start = now
                elapsed = 0
                time_remaining = self.driving_duration
        
        # Get current and next stops
        if self.is_driving:
            current_stop = "Driving"
            # Next stop is the one we're heading to
            next_stop_index = (self.current_stop_index) % len(self.stops)
            next_stop = self.stops[next_stop_index]
        else:
            current_stop = self.stops[self.current_stop_index]
            # Next stop is the next in sequence
            next_stop_index = (self.current_stop_index + 1) % len(self.stops)
            next_stop = self.stops[next_stop_index]
        
        return {
            'current_stop': current_stop,
            'next_stop': next_stop,
            'time_remaining': max(0, int(time_remaining)),
            'is_driving': self.is_driving
        }


# Global instance
bus_manager = BusStopManager()

