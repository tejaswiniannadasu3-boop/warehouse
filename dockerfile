# 1. Use an official Java image as the base
FROM eclipse-temurin:17-jdk-jammy

# 2. Install Python and required tools
RUN apt-get update && apt-get install -y python3 python3-pip python3-venv

# 3. Set the working directory inside the server
WORKDIR /app

# 4. Copy all your project files into the server
COPY . .

# 5. Install Python dependencies (runs only if you have requirements.txt)
RUN if [ -f requirements.txt ]; then pip3 install -r requirements.txt --break-system-packages; fi

# 6. Build your Java app (uncomment the line below if you use Maven)
# RUN ./mvnw clean package -DskipTests

# 7. Start your application (Replace with your actual startup command)
CMD ["python3", "main.py"]
