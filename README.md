git clone https://github.com/bibek2141/fpl-live.git

cd fpl-live

docker build -t fpl-live .

docker run -p 3000:3000 fpl-live

