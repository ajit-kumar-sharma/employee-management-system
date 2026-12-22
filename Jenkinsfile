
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
                echo 'Transferring Docker image into Minikube'

                sh '''
                    docker save ${IMAGE_NAME}:${IMAGE_TAG} -o employee-image.tar

                    docker cp employee-image.tar minikube:/root/employee-image.tar

                    docker exec minikube ctr -n k8s.io images import /root/employee-image.tar

                    docker exec minikube ctr -n k8s.io images tag \
                        docker.io/library/${IMAGE_NAME}:${IMAGE_TAG} \
                        ${IMAGE_NAME}:${IMAGE_TAG} || true

                    docker exec minikube crictl images | grep "${IMAGE_NAME}"

                    docker exec minikube rm -f /root/employee-image.tar

                    rm -f employee-image.tar
                '''
            }
        }

        stage('Deploy to Kubernetes') {
            steps {
                echo 'Deploying application to Kubernetes'

                sh '''
                    kubectl set image deployment/employee-management \
                        employee-management=${IMAGE_NAME}:${IMAGE_TAG}

                    kubectl rollout status deployment/employee-management \
                        --timeout=180s
                '''
            }
        }

        stage('Verify Kubernetes Deployment') {
            steps {
                echo 'Checking Kubernetes deployment'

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
