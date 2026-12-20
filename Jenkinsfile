pipeline {
    agent any

    options { skipDefaultCheckout(true) }
    triggers { githubPush() }

    stages {
        stage('1. Code Fetch') {
            steps {
                script {
                    def info = checkout scm
                    echo "Repository      : ${info.GIT_URL}"
                    echo "Branch          : ${info.GIT_BRANCH}"
                    echo "Commit          : ${info.GIT_COMMIT}"
                    echo "Checkout status : SUCCESS"
                }
            }
        }

        stage('2. Code Build') {
            agent {
                docker {
                    image 'node:22-alpine'
                    reuseNode true
                }
            }
            stages {
                stage('Build user-service') {
                    steps {
                        dir('services/user-service') {
                            sh 'npm ci --cache "$WORKSPACE/.npm-cache"'
                            sh 'find src -name "*.js" | xargs -n1 node --check'
                        }
                    }
                }
                stage('Build menu-service') {
                    steps {
                        dir('services/menu-service') {
                            sh 'npm ci --cache "$WORKSPACE/.npm-cache"'
                            sh 'find src -name "*.js" | xargs -n1 node --check'
                        }
                    }
                }
                stage('Build order-service') {
                    steps {
                        dir('services/order-service') {
                            sh 'npm ci --cache "$WORKSPACE/.npm-cache"'
                            sh 'find src -name "*.js" | xargs -n1 node --check'
                        }
                    }
                }
                stage('Build frontend') {
                    steps {
                        dir('frontend') {
                            sh 'npm ci --cache "$WORKSPACE/.npm-cache"'
                            sh 'npm run build'
                        }
                    }
                }
            }
        }

        stage('3. Unit Testing') {
            agent {
                docker {
                    image 'node:22-alpine'
                    reuseNode true
                }
            }
            stages {
                stage('Test user-service') {
                    steps { dir('services/user-service') { sh 'npm test' } }
                }
                stage('Test menu-service') {
                    steps { dir('services/menu-service') { sh 'npm test' } }
                }
                stage('Test order-service') {
                    steps { dir('services/order-service') { sh 'npm test' } }
                }
                stage('Test frontend') {
                    steps { dir('frontend') { sh 'npm test' } }
                }
            }
            post {
                always { junit 'services/*/reports/junit.xml, frontend/reports/junit.xml' }
            }
        }
    }

    post {
        success { echo 'PIPELINE PASSED' }
        failure { echo 'PIPELINE FAILED: the remaining stages were skipped' }
    }
}