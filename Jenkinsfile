pipeline {
    agent any

    options { skipDefaultCheckout(true) }
    triggers { githubPush() }
    environment { VERSION = "1.0.${env.BUILD_NUMBER}" }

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

        stage('4. Docker Images') {
            environment { DOCKERHUB = credentials('dockerhub') }
            stages {
                stage('Build images') {
                    steps {
                        sh '''
                            for s in user-service menu-service order-service; do
                                docker build --build-arg APP_VERSION=$VERSION -t $DOCKERHUB_USR/restaurant-$s:$VERSION -t $DOCKERHUB_USR/restaurant-$s:latest services/$s
                            done
                            docker build --build-arg APP_VERSION=$VERSION -t $DOCKERHUB_USR/restaurant-frontend:$VERSION -t $DOCKERHUB_USR/restaurant-frontend:latest frontend
                            docker images | grep restaurant-
                        '''
                    }
                }
                stage('Push images') {
                    steps {
                        sh '''
                            echo "$DOCKERHUB_PSW" | docker login -u "$DOCKERHUB_USR" --password-stdin
                            for s in user-service menu-service order-service frontend; do
                                docker push $DOCKERHUB_USR/restaurant-$s:$VERSION
                                docker push $DOCKERHUB_USR/restaurant-$s:latest
                            done
                        '''
                    }
                    post { always { sh 'docker logout' } }
                }
            }
        }
    }

    post {
        success { echo 'PIPELINE PASSED' }
        failure { echo 'PIPELINE FAILED: the remaining stages were skipped' }
    }
}