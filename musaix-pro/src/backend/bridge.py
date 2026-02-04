from pythonosc import osc_server
from pythonosc.dispatcher import Dispatcher
from supabase import create_client
import os

# Supabase Auth
# In production, use environment variables
url = os.environ.get("SUPABASE_URL", "YOUR_SUPABASE_URL")
key = os.environ.get("SUPABASE_SERVICE_ROLE_KEY", "YOUR_SUPABASE_SERVICE_ROLE_KEY") # Use service role for backend-only write

try:
    supabase = create_client(url, key)
    print("Musaix Bridge: Connected to Supabase")
except Exception as e:
    print(f"Musaix Bridge: Warning - Could not connect to Supabase: {e}")
    supabase = None

def forward_to_supabase(address, *args):
    # Map Ableton event to Musaix Pro Log
    log_entry = {
        "agent": "Ableton_OSC",
        "message": f"Event at {address}: {args}",
        "level": "info"
    }
    if supabase:
        try:
            supabase.table("agent_logs").insert(log_entry).execute()
            print(f"Forwarded: {address} -> Supabase")
        except Exception as e:
            print(f"Failed to forward: {e}")
    else:
        print(f"[Mock Forward]: {address} -> {args}")

if __name__ == "__main__":
    dispatcher = Dispatcher()
    dispatcher.map("/live/*", forward_to_supabase) # Capture all Ableton events

    print("Musaix Bridge: Listening for Ableton OSC on UDP 127.0.0.1:11000...")
    
    server = osc_server.ThreadingOSCUDPServer(("127.0.0.1", 11000), dispatcher)
    server.serve_forever()
