This is server less application with AWS Lambda and API Gateway. It is a sample application to demonstrate how to use AWS Lambda, API Gateway, SQS, SNS and DynamoDB together with a combination of onion, hexagonal architecture. The application is designed to be scalable, maintainable and testable. It is also designed to be easy to deploy and to run locally using LocalStack.
## Architecture
I used a combination of onion, hexagonal architecture to design this application. The main idea is to separate the concerns and to make the application more maintainable and testable.
<img src="readme-assets/lambda-sample-architecture.svg" height="400" width="800">
The architecture of this application is as follows:
1. The client sends a request to the API Gateway.
2. The API Gateway triggers the Lambda function.
3. The Lambda function processes the request and sends a message to the SQS queue.
4. The SQS queue triggers another Lambda function.
5. The second Lambda function processes the message and sends a notification to the SNS topic.
6. The SNS topic sends a notification to the subscribers.
7. The second Lambda function also stores the data in DynamoDB.

<img src="readme-assets/lambda-sample-flow.svg" height="550" width="800">

## Deployment
To deploy this application, I use CDK. You can use the CDK CLI to deploy the application. However, if you want to test the application locally, you can use the LocalStack. 
First, you need to start the LocalStack container:
 
```bash
$ docker-compose up -d
```
Then you need the run 

```bash
$ npm run test:integration
```
to test the application locally. This will run the integration tests against the LocalStack.

LocalStack
```bash 
cdklocal bootstrap
cdklocal deploy
```
This will deploy the application to the LocalStack. 
## Author Info
[Saman Kefayatpour](https://www.linkedin.com/in/samankefayatpour/)


