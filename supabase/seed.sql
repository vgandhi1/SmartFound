-- ============================================================
-- SmartFound: Seed Data
-- 10 representative hard-tech companies + 20 curated jobs
-- ============================================================

-- Companies
INSERT INTO companies (id, name, website, description, industry_type, funding_stage, employee_count, headquarters)
VALUES
  ('11111111-0000-0000-0000-000000000001', 'Augury', 'https://augury.com',
   'AI-powered machine health platform predicting failures before they happen.',
   ARRAY['Predictive Maintenance', 'IIoT', 'AI/ML'], 'Series C+', '200-500', 'New York, NY'),

  ('11111111-0000-0000-0000-000000000002', 'MachineMetrics', 'https://machinemetrics.com',
   'Industrial IoT platform connecting CNC machines to real-time production intelligence.',
   ARRAY['IIoT', 'MES', 'Smart Factory'], 'Series B', '50-200', 'Northampton, MA'),

  ('11111111-0000-0000-0000-000000000003', 'Sight Machine', 'https://sightmachine.com',
   'Manufacturing analytics platform enabling digital transformation at scale.',
   ARRAY['Digital Twin', 'MES', 'AI/ML'], 'Series C+', '100-300', 'San Francisco, CA'),

  ('11111111-0000-0000-0000-000000000004', 'Pano AI', 'https://pano.ai',
   'Wildfire detection using computer vision and connected sensors on towers.',
   ARRAY['Computer Vision', 'IIoT', 'Edge Computing'], 'Series B', '50-150', 'San Francisco, CA'),

  ('11111111-0000-0000-0000-000000000005', 'Tulip Interfaces', 'https://tulip.co',
   'No-code operations platform connecting the human workforce to smart factory systems.',
   ARRAY['MES', 'Smart Factory', 'IT/OT Integration'], 'Series C+', '200-500', 'Somerville, MA'),

  ('11111111-0000-0000-0000-000000000006', 'Cognite', 'https://cognite.com',
   'Industrial DataOps platform for SCADA-to-cloud integration and digital twin modeling.',
   ARRAY['SCADA to Cloud', 'Digital Twin', 'IT/OT Integration'], 'Series B', '500-1000', 'Oslo, Norway'),

  ('11111111-0000-0000-0000-000000000007', 'Bright Machines', 'https://brightmachines.com',
   'Software-defined manufacturing using intelligent robotics cells and MBSE.',
   ARRAY['Robotics', 'Smart Factory', 'Firmware'], 'Series C+', '200-500', 'San Francisco, CA'),

  ('11111111-0000-0000-0000-000000000008', 'Fictiv', 'https://fictiv.com',
   'Digital manufacturing platform for on-demand CNC machining, 3D printing, and injection molding.',
   ARRAY['Digital Manufacturing', 'Supply Chain Tech'], 'Series C+', '200-400', 'San Francisco, CA'),

  ('11111111-0000-0000-0000-000000000009', 'Sarcos Technology', 'https://sarcos.com',
   'Guardian robotic systems for industrial and defense applications.',
   ARRAY['Robotics', 'Firmware', 'PLCs & Embedded'], 'Public', '200-500', 'Salt Lake City, UT'),

  ('11111111-0000-0000-0000-000000000010', 'InfluxData', 'https://influxdata.com',
   'Time series database platform purpose-built for industrial metrics and sensor data.',
   ARRAY['IIoT', 'Edge Computing', 'SCADA to Cloud'], 'Series C+', '200-500', 'San Francisco, CA')
ON CONFLICT (name) DO NOTHING;


-- Jobs
INSERT INTO jobs (company_id, title, description, category_tags, location, is_remote, apply_url, salary_min, salary_max, employment_type, experience_level, tech_stack, is_active, source)
VALUES

-- Augury
('11111111-0000-0000-0000-000000000001',
 'Senior Software Engineer, Machine Learning Platform',
 'Design and scale the ML inference pipeline that powers real-time machine health scoring across thousands of industrial assets.

Responsibilities:
- Own the end-to-end ML model serving infrastructure (training → staging → production)
- Build vibration signal processing pipelines in Python and optimize for low-latency inference at the edge
- Collaborate with data scientists to productionize anomaly detection models
- Define observability standards for model performance across our fleet

Requirements:
- 5+ years of software engineering with 2+ years in ML platform / MLOps
- Strong Python; experience with PyTorch or TensorFlow
- Familiarity with time-series data and signal processing (FFT, wavelets)
- Experience deploying models to constrained edge devices a major plus',
 ARRAY['Predictive Maintenance AI', 'IIoT', 'Edge Computing'],
 'New York, NY', TRUE,
 'https://augury.com/careers',
 150000, 195000, 'Full-time', 'Senior',
 ARRAY['Python', 'PyTorch', 'Kafka', 'Kubernetes', 'PostgreSQL'],
 TRUE, 'seed'),

('11111111-0000-0000-0000-000000000001',
 'Embedded Software Engineer',
 'Build the firmware running on Augury''s vibration and ultrasound sensors deployed on industrial machinery worldwide.

Responsibilities:
- Develop and maintain C/C++ firmware for ARM Cortex-M processors
- Implement BLE communication protocols for sensor-to-gateway pairing
- Optimize power consumption for 5+ year battery life targets
- Write hardware-in-the-loop tests for new sensor revisions

Requirements:
- 3+ years of embedded C/C++ development
- Experience with RTOS (FreeRTOS preferred)
- BLE/Bluetooth protocol familiarity
- Ability to read schematics and work closely with hardware engineers',
 ARRAY['Firmware', 'IIoT', 'PLCs & Embedded'],
 'New York, NY', FALSE,
 'https://augury.com/careers',
 130000, 170000, 'Full-time', 'Mid Level',
 ARRAY['C', 'C++', 'FreeRTOS', 'BLE', 'ARM Cortex-M'],
 TRUE, 'seed'),

-- MachineMetrics
('11111111-0000-0000-0000-000000000002',
 'IIoT Platform Engineer',
 'Build the real-time data ingestion and processing layer connecting hundreds of CNC machines to our analytics platform.

What you''ll do:
- Design MQTT and OPC UA adapters for diverse machine tool protocols
- Scale our Kafka-based time-series ingestion pipeline to handle 1M+ events/sec
- Build dashboards surfacing OEE (Overall Equipment Effectiveness) metrics
- Partner with customers'' IT/OT teams on network segmentation and security

What we need:
- Deep understanding of industrial protocols: OPC UA, MQTT, Modbus, Ethernet/IP
- Experience with real-time streaming (Kafka, Flink, or Spark Streaming)
- Python or Go for backend service development
- Familiarity with ISA-95 manufacturing hierarchy',
 ARRAY['IIoT', 'MES', 'IT/OT Integration', 'SCADA to Cloud'],
 'Northampton, MA', TRUE,
 'https://machinemetrics.com/careers',
 140000, 185000, 'Full-time', 'Senior',
 ARRAY['Python', 'Go', 'Kafka', 'OPC UA', 'MQTT', 'PostgreSQL', 'TimescaleDB'],
 TRUE, 'seed'),

-- Sight Machine
('11111111-0000-0000-0000-000000000003',
 'Digital Twin Engineer',
 'Create physics-informed digital twins of manufacturing processes for Fortune 500 factory clients.

Key responsibilities:
- Build 3D asset models and synchronize them with live PLC/SCADA data feeds
- Implement real-time state estimation algorithms using Kalman filtering
- Develop simulation environments for predictive what-if analysis
- Integrate with Unity3D or Omniverse for visualization layer

Must have:
- Experience with simulation frameworks (SimPy, AnyLogic, or custom)
- Python and SQL proficiency
- Working knowledge of PLC data and manufacturing KPIs
- Strong interest in physics-based modeling and digital manufacturing',
 ARRAY['Digital Twin', 'MES', 'SCADA to Cloud'],
 'San Francisco, CA', TRUE,
 'https://sightmachine.com/careers',
 155000, 200000, 'Full-time', 'Senior',
 ARRAY['Python', 'SimPy', 'Unity3D', 'Kafka', 'PostgreSQL', 'OPC UA'],
 TRUE, 'seed'),

-- Tulip Interfaces
('11111111-0000-0000-0000-000000000005',
 'MES Integration Engineer',
 'Connect Tulip''s operations platform to ERP, SCADA, and legacy manufacturing systems for global manufacturers.

You will:
- Design and build bidirectional integrations with SAP, Oracle, and custom MES systems
- Implement ISA-88 and ISA-95 data models in our platform
- Write OPC UA servers and MQTT brokers for shop-floor connectivity
- Provide technical leadership during enterprise customer onboarding

Requirements:
- 4+ years in industrial software integration
- Hands-on experience with SAP PP/QM or equivalent ERP manufacturing modules
- Strong REST API and GraphQL skills
- ISA-95 or MESA framework knowledge strongly preferred',
 ARRAY['MES', 'IT/OT Integration', 'Smart Factory'],
 'Somerville, MA', TRUE,
 'https://tulip.co/careers',
 135000, 175000, 'Full-time', 'Mid Level',
 ARRAY['Python', 'Node.js', 'SAP', 'OPC UA', 'MQTT', 'REST', 'GraphQL'],
 TRUE, 'seed'),

('11111111-0000-0000-0000-000000000005',
 'Full Stack Engineer, Factory Apps',
 'Build the no-code frontend and real-time data layer that powers Tulip''s in-browser manufacturing applications.

Role summary:
- Develop React components for Tulip''s drag-and-drop app builder
- Build WebSocket infrastructure pushing live machine data to browser UIs
- Implement offline-first capabilities for factory floor tablets
- Write end-to-end Playwright tests for manufacturing workflow scenarios

Qualifications:
- 3+ years with React and TypeScript
- Experience with WebSockets or SSE for real-time UIs
- Familiarity with service workers and offline-first web architecture
- Bonus: experience with industrial HMI or SCADA visualization',
 ARRAY['Smart Factory', 'MES', 'IT/OT Integration'],
 'Somerville, MA', TRUE,
 'https://tulip.co/careers',
 125000, 165000, 'Full-time', 'Mid Level',
 ARRAY['React', 'TypeScript', 'WebSockets', 'Node.js', 'PostgreSQL'],
 TRUE, 'seed'),

-- Cognite
('11111111-0000-0000-0000-000000000006',
 'SCADA to Cloud Integration Architect',
 'Lead the technical architecture connecting oil & gas and manufacturing SCADA systems to Cognite''s cloud data platform.

Responsibilities:
- Design secure DMZ architectures bridging OT networks to CDF (Cognite Data Fusion)
- Build extractors for OSIsoft PI, Honeywell Experion, and Siemens WinCC
- Implement OPC UA aggregation servers and MQTT bridges
- Define security hardening standards for IT/OT network convergence

Requirements:
- 7+ years in industrial automation or OT engineering
- Deep expertise in OPC UA, OPC DA, and Modbus protocols
- Experience with Purdue model and IEC 62443 industrial security standard
- Scripting proficiency in Python',
 ARRAY['SCADA to Cloud', 'IT/OT Integration', 'Digital Twin'],
 'Houston, TX', TRUE,
 'https://cognite.com/careers',
 175000, 230000, 'Full-time', 'Staff / Principal',
 ARRAY['Python', 'OPC UA', 'Modbus', 'OSIsoft PI', 'Azure', 'Kafka'],
 TRUE, 'seed'),

-- Bright Machines
('11111111-0000-0000-0000-000000000007',
 'Robotics Software Engineer',
 'Program and optimize the motion planning and vision systems for Bright Machines'' assembly robotics cells.

What you''ll work on:
- Develop motion planning algorithms for 6-DOF collaborative robot arms
- Integrate 2D/3D computer vision for part location and quality inspection
- Write ROS2 nodes for cell orchestration and inter-robot communication
- Deploy and debug cells at customer factory sites globally

What you bring:
- B.S./M.S. in Robotics, CS, or Mechatronics
- 3+ years with ROS/ROS2 in a production setting
- Python and C++ proficiency
- Experience with industrial cameras (Basler, Cognex) and depth sensors',
 ARRAY['Robotics', 'Computer Vision', 'Smart Factory', 'Firmware'],
 'San Francisco, CA', FALSE,
 'https://brightmachines.com/careers',
 145000, 190000, 'Full-time', 'Senior',
 ARRAY['ROS2', 'Python', 'C++', 'OpenCV', 'PyTorch', 'Linux'],
 TRUE, 'seed'),

-- Pano AI
('11111111-0000-0000-0000-000000000004',
 'Edge AI / Computer Vision Engineer',
 'Deploy and optimize wildfire detection deep learning models on solar-powered edge hardware mounted on remote towers.

Responsibilities:
- Quantize and prune PyTorch models for deployment on NVIDIA Jetson and Raspberry Pi CM4
- Develop camera calibration and panoramic image stitching pipelines
- Build CI/CD workflows for OTA model updates to remote edge devices
- Optimize power and thermal profiles for 24/7 off-grid operation

Required experience:
- 3+ years in computer vision or edge AI
- PyTorch model optimization: quantization, pruning, TensorRT export
- Embedded Linux, Docker, and cross-compilation toolchains
- Strong Python; bonus for C++ and CUDA kernels',
 ARRAY['Computer Vision', 'Edge Computing', 'IIoT', 'Predictive Maintenance AI'],
 'San Francisco, CA', TRUE,
 'https://pano.ai/careers',
 140000, 185000, 'Full-time', 'Mid Level',
 ARRAY['Python', 'PyTorch', 'TensorRT', 'CUDA', 'Docker', 'NVIDIA Jetson', 'Linux'],
 TRUE, 'seed'),

-- InfluxData
('11111111-0000-0000-0000-000000000010',
 'Senior Software Engineer, Time Series Storage',
 'Scale InfluxDB''s storage engine to handle petabyte-scale industrial sensor data.

Core work:
- Develop the TSM (Time-Structured Merge Tree) storage engine in Go
- Build cardinality management features for high-dimensional sensor tag spaces
- Implement columnar compression algorithms for floating-point time series
- Collaborate with the open-source community on InfluxDB line protocol extensions

Minimum qualifications:
- 5+ years of backend systems engineering
- Strong Go or Rust proficiency; low-level systems coding comfort
- Understanding of LSM trees, B-trees, and storage engine design
- Experience with distributed systems and consensus algorithms (Raft)',
 ARRAY['IIoT', 'Edge Computing', 'SCADA to Cloud'],
 'Remote', TRUE,
 'https://influxdata.com/careers',
 160000, 210000, 'Full-time', 'Senior',
 ARRAY['Go', 'Rust', 'InfluxDB', 'Kafka', 'Kubernetes', 'Protocol Buffers'],
 TRUE, 'seed'),

-- Sarcos
('11111111-0000-0000-0000-000000000009',
 'Embedded Systems Engineer — Exoskeleton Control',
 'Develop real-time control software for Guardian XO full-body robotic exoskeleton used in industrial settings.

You will:
- Write safety-critical C code for STM32 and TI microcontrollers running QNX RTOS
- Implement PID and model-predictive control loops for 24-DOF haptic feedback
- Integrate CAN bus communication between joint controllers and central supervisor
- Support IEC 61508 SIL-2 functional safety certification process

Requirements:
- 4+ years embedded C/C++ in safety-critical systems
- Real-time OS experience (QNX, VxWorks, or INTEGRITY)
- CAN bus and EtherCAT protocol expertise
- Strong fundamentals in control theory',
 ARRAY['Robotics', 'Firmware', 'PLCs & Embedded'],
 'Salt Lake City, UT', FALSE,
 'https://sarcos.com/careers',
 130000, 175000, 'Full-time', 'Mid Level',
 ARRAY['C', 'C++', 'QNX', 'CAN Bus', 'EtherCAT', 'STM32', 'FreeRTOS'],
 TRUE, 'seed'),

-- Additional roles for variety
('11111111-0000-0000-0000-000000000002',
 'Data Engineer, Industrial Analytics',
 'Build the data pipelines that transform raw CNC machine telemetry into production OEE dashboards.

Responsibilities:
- Design dbt models transforming raw sensor events into production analytics
- Build Airflow DAGs orchestrating nightly machine health report generation
- Implement data quality checks on high-frequency time series ingestion
- Partner with customers to define KPI schemas aligned to their ERP data

Requirements:
- 3+ years in data engineering
- Strong SQL and Python (pandas, polars)
- Experience with dbt Core and Airflow
- Bonus: TimescaleDB or InfluxDB experience',
 ARRAY['IIoT', 'MES'],
 'Northampton, MA', TRUE,
 'https://machinemetrics.com/careers',
 120000, 155000, 'Full-time', 'Mid Level',
 ARRAY['Python', 'SQL', 'dbt', 'Airflow', 'TimescaleDB', 'Kafka'],
 TRUE, 'seed'),

('11111111-0000-0000-0000-000000000006',
 'Product Engineer, Industrial AI',
 'Build Cognite AI-powered anomaly detection features that surface asset health insights from SCADA historian data.

What this role involves:
- Implement time-series anomaly detection on OSIsoft PI and AspenTech data
- Build LLM-powered chat interface for querying process data in natural language
- Develop Python SDK examples for the industrial data science community
- Co-create customer onboarding playbooks with solutions engineering

Required background:
- 3+ years Python with ML/data science exposure
- Experience with industrial time-series data or process simulation
- REST API design and SDK development
- Strong written communication for documentation',
 ARRAY['SCADA to Cloud', 'Predictive Maintenance AI', 'Digital Twin'],
 'Austin, TX', TRUE,
 'https://cognite.com/careers',
 145000, 185000, 'Full-time', 'Mid Level',
 ARRAY['Python', 'FastAPI', 'PyTorch', 'LangChain', 'OpenAI', 'TimescaleDB'],
 TRUE, 'seed'),

('11111111-0000-0000-0000-000000000003',
 'Staff Engineer, Manufacturing Data Platform',
 'Define the technical vision for Sight Machine''s multi-tenant manufacturing data lakehouse serving 50+ global factories.

Scope of impact:
- Architect the migration from on-prem Hadoop to cloud-native Delta Lake
- Drive adoption of dbt and data contracts across engineering teams
- Define real-time streaming data standards for factory floor event sourcing
- Mentor 8-person data engineering team and represent platform in roadmap planning

Profile we''re looking for:
- 10+ years data/platform engineering; 3+ years at staff/principal level
- Apache Spark, Delta Lake, and lakehouse architecture expertise
- Manufacturing domain knowledge (ISA-95, OEE, MES) strongly preferred
- Experience with multi-tenant B2B SaaS data isolation patterns',
 ARRAY['MES', 'Digital Twin', 'SCADA to Cloud'],
 'San Francisco, CA', TRUE,
 'https://sightmachine.com/careers',
 195000, 260000, 'Full-time', 'Staff / Principal',
 ARRAY['Python', 'Spark', 'Delta Lake', 'dbt', 'Kafka', 'Kubernetes', 'Terraform'],
 TRUE, 'seed'),

('11111111-0000-0000-0000-000000000007',
 'Computer Vision Engineer — Quality Inspection',
 'Build the defect detection system that inspects PCBAs and mechanical assemblies coming off Bright Machines'' robotic cells.

Day-to-day:
- Train and evaluate YOLO-based defect detection models on manufacturing imagery
- Build automated labeling pipelines using active learning to reduce annotation costs
- Deploy models to NVIDIA Jetson at cell level with sub-100ms inference latency
- Define acceptance criteria for new defect classes with quality engineers

What you have:
- M.S. or equivalent experience in computer vision / deep learning
- 2+ years training object detection or segmentation models in production
- Python, PyTorch, and MLflow proficiency
- Experience with structured light or 3D point cloud inspection a plus',
 ARRAY['Computer Vision', 'Robotics', 'Smart Factory', 'Edge Computing'],
 'San Francisco, CA', FALSE,
 'https://brightmachines.com/careers',
 135000, 180000, 'Full-time', 'Mid Level',
 ARRAY['Python', 'PyTorch', 'YOLO', 'OpenCV', 'NVIDIA Jetson', 'MLflow'],
 TRUE, 'seed'),

('11111111-0000-0000-0000-000000000008',
 'Platform Engineer, Supply Chain Intelligence',
 'Build the real-time supply chain visibility features connecting Fictiv''s distributed manufacturing network.

What you''ll build:
- Webhook and event-streaming infrastructure notifying customers of order status changes
- Supplier capacity and lead-time prediction models feeding our quoting engine
- GraphQL API layer abstracting dozens of manufacturing partner integrations
- React dashboard surfacing supply chain KPIs for procurement teams

Background:
- 4+ years backend engineering in a marketplace or logistics/supply chain product
- Python or TypeScript, GraphQL, and event-driven architecture expertise
- Familiarity with ERP or procurement systems (SAP Ariba, Coupa) a bonus',
 ARRAY['Supply Chain Tech', 'Smart Factory'],
 'San Francisco, CA', TRUE,
 'https://fictiv.com/careers',
 140000, 180000, 'Full-time', 'Senior',
 ARRAY['Python', 'TypeScript', 'GraphQL', 'Kafka', 'PostgreSQL', 'React'],
 TRUE, 'seed'),

('11111111-0000-0000-0000-000000000010',
 'Developer Advocate, Industrial IoT',
 'Grow InfluxDB adoption among IIoT engineers building sensor data pipelines at manufacturing and energy companies.

Responsibilities:
- Create tutorials, sample code, and reference architectures for OPC UA and MQTT ingestion into InfluxDB
- Speak at industry conferences (ISA, Industry of Things World)
- Build open-source integrations with popular industrial platforms (Ignition, Node-RED)
- Gather community feedback to influence product roadmap

Requirements:
- Background in IIoT, industrial automation, or embedded systems
- Strong technical writing and public speaking skills
- Go or Python programming experience
- Prior developer relations or developer community experience preferred',
 ARRAY['IIoT', 'SCADA to Cloud', 'Edge Computing'],
 'Remote', TRUE,
 'https://influxdata.com/careers',
 110000, 145000, 'Full-time', 'Mid Level',
 ARRAY['Go', 'Python', 'InfluxDB', 'OPC UA', 'MQTT', 'Node-RED'],
 TRUE, 'seed'),

('11111111-0000-0000-0000-000000000001',
 'Site Reliability Engineer, Industrial Edge',
 'Own the reliability and deployment infrastructure for Augury''s fleet of 50,000+ edge monitoring devices.

Core responsibilities:
- Design OTA update infrastructure for embedded Linux devices (Mender or Balena)
- Build observability pipelines aggregating logs and metrics from edge to cloud
- Define SLOs for data freshness, connection uptime, and inference latency
- Lead incident response for production issues affecting monitored customer assets

Requirements:
- 4+ years SRE or platform engineering
- Linux systems administration; Yocto or Buildroot experience valued
- Terraform, Kubernetes, and cloud-native tooling (AWS preferred)
- Experience with IoT device management platforms (AWS IoT, Azure IoT Hub)',
 ARRAY['IIoT', 'Edge Computing', 'Predictive Maintenance AI'],
 'New York, NY', TRUE,
 'https://augury.com/careers',
 145000, 190000, 'Full-time', 'Senior',
 ARRAY['Linux', 'Terraform', 'Kubernetes', 'AWS IoT', 'Python', 'Prometheus', 'Grafana'],
 TRUE, 'seed'),

('11111111-0000-0000-0000-000000000004',
 'Backend Engineer, Sensor Data Infrastructure',
 'Build the cloud-side infrastructure receiving, storing, and serving petabytes of panoramic imagery and sensor telemetry.

What you''ll own:
- High-throughput S3-based image ingestion pipeline (1M+ images/day)
- gRPC services distributing detection results to web and mobile clients
- Geospatial indexing for tower and camera location queries
- Autoscaling GPU inference fleet on AWS

Stack and experience needed:
- 3+ years backend with Python or Go
- AWS (S3, ECS/EKS, SQS), gRPC, PostgreSQL/PostGIS
- Experience with video or image data pipelines at scale a plus',
 ARRAY['IIoT', 'Computer Vision', 'Edge Computing'],
 'San Francisco, CA', TRUE,
 'https://pano.ai/careers',
 135000, 175000, 'Full-time', 'Mid Level',
 ARRAY['Python', 'Go', 'gRPC', 'AWS', 'PostgreSQL', 'PostGIS', 'Kafka'],
 TRUE, 'seed');
