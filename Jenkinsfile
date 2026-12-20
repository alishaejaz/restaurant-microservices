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
    }
}