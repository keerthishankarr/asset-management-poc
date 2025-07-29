# Asset Management POC - Local Setup Guide

## 🚀 Quick Setup Steps

### 1. Clone and Pull Latest Changes
```bash
git clone <repository-url>
cd asset-management-poc
git checkout feature/evse-view-and-edit
git pull origin feature/evse-view-and-edit
```

### 2. Backend Setup (Java/Spring Boot)
```bash
# Compile the backend
mvn clean compile

# Run tests (optional)
mvn test

# Start the backend server
mvn spring-boot:run
```
The backend will run on `http://localhost:8080`

### 3. Frontend Setup (Angular)
```bash
# Navigate to frontend directory
cd frontend/shell

# Install dependencies
npm install

# Clear Angular cache (if you have build issues)
npm run ng cache clean

# Start the development server
npm start
```
The frontend will run on `http://localhost:4200`

## 🔧 Troubleshooting Common Issues

### Issue 1: "JIT compilation failed" or "@angular/compiler not available"
**Solution:**
```bash
cd frontend/shell
rm -rf node_modules package-lock.json
npm install
npm start
```

### Issue 2: "asset-detail.component.html not found"
**Solution:**
Make sure you pulled the latest changes:
```bash
git pull origin feature/evse-view-and-edit
```

### Issue 3: Angular compilation errors
**Solution:**
```bash
cd frontend/shell
# Clear Angular cache
npx ng cache clean
# Or if that doesn't work:
rm -rf .angular/cache
npm start
```

### Issue 4: Port already in use
**Solution:**
```bash
# Kill processes on ports
lsof -ti:4200 | xargs kill -9  # Frontend
lsof -ti:8080 | xargs kill -9  # Backend

# Or use different ports
npm start -- --port 4201
mvn spring-boot:run -Dserver.port=8081
```

## 📋 Prerequisites

- **Java 17+** (check with `java -version`)
- **Maven 3.6+** (check with `mvn -version`)
- **Node.js 16+** (check with `node -version`)
- **npm 8+** (check with `npm -version`)

## 🗂️ Project Structure

```
asset-management-poc/
├── src/                          # Backend Java source
├── frontend/
│   └── shell/                    # Main Angular application
│       ├── src/app/components/   # Angular components
│       ├── package.json          # Frontend dependencies
│       └── angular.json          # Angular configuration
├── pom.xml                       # Backend dependencies
└── README.md                     # Project documentation
```

## ✅ Verification Steps

1. **Backend running**: Visit `http://localhost:8080/api/v1/assets/health`
2. **Frontend running**: Visit `http://localhost:4200`
3. **Full stack**: Frontend should load and display asset management interface

## 🆘 Still Having Issues?

1. **Check Java version**: Must be Java 17+
2. **Check Node version**: Must be Node 16+
3. **Clear all caches**:
   ```bash
   # Backend
   mvn clean
   
   # Frontend
   cd frontend/shell
   rm -rf node_modules .angular/cache dist/
   npm install
   ```

4. **Restart your IDE/terminal** after installing dependencies

## 📞 Contact

If you're still having issues, please share:
1. Your Java version (`java -version`)
2. Your Node version (`node -version`)
3. The exact error message
4. Which step failed