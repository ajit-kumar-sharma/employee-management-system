
pipeline {
    agent any

    tools {
        jdk 'JDK21'
        maven 'Maven'
    }

    environment {
        IMAGE_NAME = 'employee-management-system'
        IMAGE_TAG = "${BUILD_NUMBER}"
    }

    stages {

        stage('Checkout') {
            steps {
                echo 'Checking out source code from GitHub'
                checkout scm
            }
        }

        stage('Build') {
            steps {
                echo 'Building Spring Boot application'
                sh 'mvn clean compile'
            }
        }

        stage('Test') {
            steps {
                echo 'Running automated tests'
                sh 'mvn test'
            }
        }

        stage('Package') {
            steps {
                echo 'Packaging application'
                sh 'mvn package -DskipTests'
            }
        }

        stage('Docker Build') {
            steps {
                echo 'Building Docker image for Minikube'

                sh '''
                    docker build \
                        --platform linux/amd64 \
                        --provenance=false \
                        --sbom=false \
                        -t ${IMAGE_NAME}:${IMAGE_TAG} .
                '''
            }
        }

        stage('Load Image into Minikube') {
            steps {
                echo 'Loading Docker image into Minikube'

                sh '''
                    sudo -n -u ajit /usr/local/bin/jenkins-minikube-load ${IMAGE_NAME}:${IMAGE_TAG}
                '''
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                echo 'Deploying application to Kubernetes'

                sh '''
                    PREVIOUS_IMAGE=$(kubectl get deployment employee-management \
                        -o jsonpath='{.spec.template.spec.containers[?(@.name=="employee-management")].image}')

                    echo "Previous image: ${PREVIOUS_IMAGE}"
                    echo "New image: ${IMAGE_NAME}:${IMAGE_TAG}"

                    kubectl set image deployment/employee-management \
                        employee-management=${IMAGE_NAME}:${IMAGE_TAG}

                    if ! kubectl rollout status deployment/employee-management \
                        --timeout=180s; then

                        echo "Deployment failed. Restoring previous image: ${PREVIOUS_IMAGE}"

                        kubectl set image deployment/employee-management \
                            employee-management="${PREVIOUS_IMAGE}"

                        kubectl rollout status deployment/employee-management \
                            --timeout=180s

                        exit 1
                    fi
                '''
            }
        }

        stage('Verify Kubernetes Deployment') {
            steps {
                echo 'Verifying Kubernetes deployment'

                sh '''
                    kubectl get deployments
                    kubectl get pods -l app=employee-management
                    kubectl get services
                '''
            }
        }
    }

    post {
        success {
            echo 'Employee Management System CI/CD pipeline completed successfully!'
        }

        failure {
            echo 'Pipeline failed. Please check the Jenkins console output.'
        }

        always {
            echo 'Pipeline execution finished.'
        }
    }
}
