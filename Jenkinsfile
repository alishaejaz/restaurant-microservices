pipeline {
    agent any

    options { skipDefaultCheckout(true) }
    triggers { githubPush() }
    environment { VERSION = "1.0.${env.BUILD_NUMBER}" }

    parameters {
        booleanParam(name: 'RUN_CLEANUP', defaultValue: false,
                     description: 'Stage 8: delete the application, monitoring and images at the end of this run')
        string(name: 'CLEANUP_DELAY_MINUTES', defaultValue: '5',
               description: 'Minutes to wait before cleanup, to check the application and monitoring first')
    }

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

        stage('5. Functional Testing') {
            environment { DOCKERHUB = credentials('dockerhub') }
            steps {
                sh '''
                    # Remove anything left over from an earlier run
                    docker rm -f test-mongo test-user test-menu test-order test-frontend test-selenium 2>/dev/null || true
                    docker network rm restaurant-test 2>/dev/null || true
                    rm -rf functional-tests/reports functional-tests/screenshots

                    # Start a temporary copy of the whole app
                    docker network create restaurant-test
                    docker run -d --name test-mongo --network restaurant-test mongo:7
                    docker run -d --name test-user --network restaurant-test --network-alias user-service -e MONGO_URI=mongodb://test-mongo:27017/user_db -e JWT_SECRET=functional-test -e ADMIN_EMAIL=admin@test.local -e ADMIN_PASSWORD=admin123 $DOCKERHUB_USR/restaurant-user-service:$VERSION
                    docker run -d --name test-menu --network restaurant-test --network-alias menu-service -e MONGO_URI=mongodb://test-mongo:27017/menu_db -e JWT_SECRET=functional-test -e USER_SERVICE_URL=http://user-service:5001 $DOCKERHUB_USR/restaurant-menu-service:$VERSION
                    docker run -d --name test-order --network restaurant-test --network-alias order-service -e MONGO_URI=mongodb://test-mongo:27017/order_db -e JWT_SECRET=functional-test -e USER_SERVICE_URL=http://user-service:5001 -e MENU_SERVICE_URL=http://menu-service:5002 $DOCKERHUB_USR/restaurant-order-service:$VERSION
                    docker run -d --name test-frontend --network restaurant-test --network-alias frontend $DOCKERHUB_USR/restaurant-frontend:$VERSION
                    docker run -d --name test-selenium --network restaurant-test --network-alias selenium --shm-size=2g selenium/standalone-chrome

                    # Run the Selenium tests
                    docker run --rm --network restaurant-test -v "$WORKSPACE/functional-tests:/tests" -w /tests -e APP_URL=http://frontend:8080 -e SELENIUM_URL=http://selenium:4444 -e ADMIN_EMAIL=admin@test.local -e ADMIN_PASSWORD=admin123 python:3.12-slim sh -c "pip install -q -r requirements.txt && pytest -v --junitxml=reports/junit.xml --html=reports/report.html --self-contained-html; status=\\$?; chown -R $(id -u):$(id -g) /tests; exit \\$status"
                '''
            }
            post {
                always {
                    junit testResults: 'functional-tests/reports/junit.xml', allowEmptyResults: true
                    archiveArtifacts artifacts: 'functional-tests/reports/report.html, functional-tests/screenshots/*.png', allowEmptyArchive: true
                    sh 'docker rm -f test-mongo test-user test-menu test-order test-frontend test-selenium || true; docker network rm restaurant-test || true'
                }
            }
        }

        stage('6. Kubernetes Deployment') {
            steps {
                sh '''
                    # Apply every manifest, putting this build's version in place of IMAGE_TAG
                    for f in k8s/*.yaml; do
                        sed "s/IMAGE_TAG/$VERSION/g" "$f" | kubectl apply -f -
                    done

                    # Wait until every service is running
                    for d in mongodb user-service menu-service order-service frontend; do
                        kubectl -n restaurant rollout status deployment/$d --timeout=300s
                    done

                    kubectl get pv
                    kubectl -n restaurant get deployments,pods,services,pvc,hpa -o wide
                '''
            }
        }

        stage('7. Monitoring') {
            steps {
                sh '''
                    # Prometheus, kube-state-metrics and Grafana
                    kubectl apply -f k8s/monitoring/

                    # The Grafana dashboard, stored as a ConfigMap
                    kubectl -n monitoring create configmap grafana-dashboards --from-file=k8s/monitoring/dashboards/ --dry-run=client -o yaml | kubectl apply -f -

                    for d in kube-state-metrics prometheus grafana; do
                        kubectl -n monitoring rollout status deployment/$d --timeout=300s
                    done

                    kubectl -n monitoring get deployments,pods,services -o wide
                '''
            }
        }

        stage('8. Cleanup') {
            when { expression { params.RUN_CLEANUP } }
            steps {
                echo "Waiting ${params.CLEANUP_DELAY_MINUTES} minutes so the application and monitoring can be checked first"
                sleep time: params.CLEANUP_DELAY_MINUTES.toInteger(), unit: 'MINUTES'
                sh '''
                    echo "=== Removing the Kubernetes application, monitoring and storage"
                    kubectl delete namespace restaurant monitoring --ignore-not-found --wait=true
                    kubectl delete pv mongodb-pv --ignore-not-found
                    kubectl delete clusterrolebinding,clusterrole prometheus kube-state-metrics --ignore-not-found
                    minikube ssh -- sudo rm -rf /data/restaurant-mongodb

                    echo "=== Removing the application's Docker containers"
                    docker ps -aq --filter "name=test-" | xargs -r docker rm -f

                    echo "=== Removing the application's Docker images"
                    docker images --format "{{.Repository}}:{{.Tag}}" | grep "/restaurant-" | xargs -r docker rmi -f
                    docker image prune -f

                    echo "=== What is left"
                    kubectl get namespaces
                    kubectl get pv
                    docker ps -a
                    docker images
                '''
            }
        }
    }

    post {
        success { echo 'PIPELINE PASSED' }
        failure { echo 'PIPELINE FAILED: the remaining stages were skipped' }
    }
}
