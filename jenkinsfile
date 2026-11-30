pipeline {
  agent any
  environment {
    DB_HOST = 'localhost'
    DB_USER = 'root'
    DB_NAME = 'logindb'
    DB_PASSWORD = credentials('db-password')
  }
  stages {
    stage('Checkout') {
      steps { checkout scm }
    }
    stage('Install') {
      steps { bat 'npm ci' }
    }
    stage('Run app') {
      steps { bat 'node server.js' }
    }
  }
}