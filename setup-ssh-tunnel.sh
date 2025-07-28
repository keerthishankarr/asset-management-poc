#!/bin/bash

# SSH Tunnel Setup for MongoDB Connection
# This script creates an SSH tunnel to your AWS dev server

echo "Setting up SSH tunnel for MongoDB connection..."

# Replace these variables with your actual AWS server details
AWS_HOST="ec2-54-91-49-23.compute-1.amazonaws.com"
AWS_USER="ec2-user"
SSH_KEY_PATH="~/.ssh/id_rsa"
REMOTE_MONGO_PORT="27017"  # The actual MongoDB port on your AWS server
LOCAL_PORT="27018"         # The local port we'll use

echo "Creating SSH tunnel..."
echo "AWS Host: $AWS_HOST"
echo "AWS User: $AWS_USER"
echo "Local Port: $LOCAL_PORT -> Remote Port: $REMOTE_MONGO_PORT"

# Create the SSH tunnel
# -L: Local port forwarding
# -N: Don't execute remote commands
# -f: Run in background
ssh -L $LOCAL_PORT:localhost:$REMOTE_MONGO_PORT -N -f $AWS_USER@$AWS_HOST -i $SSH_KEY_PATH

if [ $? -eq 0 ]; then
    echo "✅ SSH tunnel created successfully!"
    echo "📡 MongoDB is now accessible at localhost:$LOCAL_PORT"
    echo "🔗 Connection string: mongodb://root:jiRwe9MPqq@localhost:$LOCAL_PORT/amsdb?directConnection=true&authMechanism=SCRAM-SHA-1"
    echo ""
    echo "To stop the tunnel later, find the process with:"
    echo "ps aux | grep ssh | grep $LOCAL_PORT"
    echo "And kill it with: kill <process-id>"
else
    echo "❌ Failed to create SSH tunnel"
    echo "Please check your AWS server details and SSH key"
fi