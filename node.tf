provider "aws" {
  region = "us-east-1"
}

variable "region" {
  default = "us-east-1"
}

data "aws_caller_identity" "current" {}

resource "aws_iam_role" "eth_node_role" {

  name = "eth-node-role"

  assume_role_policy = jsonencode({
    Version = "2012-10-17",
    Statement = [{
      Effect = "Allow",
      Principal = {
        Service = "ec2.amazonaws.com"
      },
      Action = "sts:AssumeRole"
    }]
  })
}

resource "aws_iam_role_policy" "eth_node_policy" {

  name = "eth-node-policy"
  role = aws_iam_role.eth_node_role.id

  policy = jsonencode({
    Version = "2012-10-17",
    Statement = [{
      Effect = "Allow",
      Action = [
        "logs:CreateLogGroup",
        "logs:CreateLogStream",
        "logs:PutLogEvents"
      ],
      Resource = "arn:aws:logs:${var.region}:${data.aws_caller_identity.current.account_id}:log-group:/aws/ec2/ethereum-node*"
    }]
  })
}

resource "aws_iam_instance_profile" "eth_node_profile" {
  name = "eth-node-instance-profile"
  role = aws_iam_role.eth_node_role.name
}

resource "aws_instance" "ethereum_node" {
  ami           = "ami-0c55b159cbfafe1f0" # Ubuntu 20.04
  instance_type = "t3.medium"
  key_name      = "eth-node-key"
  ebs_optimized = true # Explicitly enable EBS optimization
  monitoring = true  # Enables detailed monitoring
  iam_instance_profile = aws_iam_instance_profile.eth_node_profile.name # IAM profile added

  tags = {
    Name = "EthereumNode"
  }

  user_data = <<-EOF
              #!/bin/bash
              sudo apt-get update
              sudo apt-get install -y software-properties-common
              sudo add-apt-repository -y ppa:ethereum/ethereum
              sudo apt-get update
              sudo apt-get install -y ethereum
              geth --http --http.addr "0.0.0.0" --http.port 8545 --http.api "eth,web3,net" &
              EOF

  vpc_security_group_ids = [aws_security_group.ethereum_sg.id]

  metadata_options {
    http_endpoint = "enabled"
    http_tokens   = "required" # Enforces IMDSv2
  }

  root_block_device {
    encrypted   = true        # Enforce EBS encryption
    volume_size = 30          # Optional: default is 8 GB
    volume_type = "gp3"       # Optional: modern general-purpose SSD
  }
}

resource "aws_security_group" "ethereum_sg" {
  name        = "ethereum-node-sg"
  description = "Allow Ethereum JSON-RPC and SSH"

  ingress {
    description = "SSH from anywhere"
    from_port   = 22
    to_port     = 22
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"] # ❌ Vulnerability: open SSH access, 
  }

  ingress {
    description = "Ethereum JSON-RPC"
    from_port   = 8545
    to_port     = 8545
    protocol    = "tcp"
    cidr_blocks = ["0.0.0.0/0"] # ❌ Vulnerability: open RPC access (unauthenticated)
  }

  egress {
    description = "Allow all outbound traffic"
    from_port   = 443             # 443/0
    to_port     = 443             # 443/0
    protocol    = "tcp"          # "tcp"/"-1"
    cidr_blocks = ["0.0.0.0/0"] #
  }
}
