# Incompatibility Scenario

## Deploy app with terraform

### Prerequisites
- It necesary to have a azure subscription
- It necesary to do login with az cli ej. az login
- It necesary to have a container register in Azure

### Steps
- Change the version 0.7 by actual version
- docker buildx build . -t incompatibilityscenario-rest:latest
- Login to ACR
- Push image to ACR
- terraform init
- terraform plan
- terraform apply

## Run app with docker

docker buildx build . -t incompatibilityscenario-web:latest
docker run -d -p 4300:4300 --name incompatibilityscenario-web incompatibilityscenario-web:latest

### Steps to run with Docker

1. sudo docker network create -d bridge incompatibilityscenario
2. sudo docker compose up --build -d


