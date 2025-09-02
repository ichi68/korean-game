/* FIGHTING! for My Idol 韓国語学習ゲーム - ブロック崩しゲーム */

class KoreanBreakoutGame {
    constructor(canvas) {
        this.canvas = canvas;
        this.ctx = canvas.getContext('2d');
        this.isRunning = false;
        this.isPaused = false;
        
        // ゲーム設定
        this.paddleWidth = 100;
        this.paddleHeight = 15;
        this.ballSize = 8;
        this.blockWidth = 75;
        this.blockHeight = 30;
        this.blockRows = 6;
        this.blockCols = 10;
        
        // ゲーム状態
        this.score = 0;
        this.lives = 3;
        this.level = 1;
        this.learnedWords = [];
        
        this.initializeGame();
        this.bindEvents();
    }

    initializeGame() {
        // パドル初期化
        this.paddle = {
            x: this.canvas.width / 2 - this.paddleWidth / 2,
            y: this.canvas.height - 30,
            width: this.paddleWidth,
            height: this.paddleHeight
        };

        // ボール初期化
        this.ball = {
            x: this.canvas.width / 2,
            y: this.canvas.height / 2,
            dx: 3,
            dy: -3,
            size: this.ballSize
        };

        // ブロック初期化
        this.initializeBlocks();
    }

    initializeBlocks() {
        this.blocks = [];
        const vocabulary = getRandomVocabulary(this.blockRows * this.blockCols);
        
        let vocabIndex = 0;
        for (let row = 0; row < this.blockRows; row++) {
            for (let col = 0; col < this.blockCols; col++) {
                if (vocabIndex < vocabulary.length) {
                    this.blocks.push({
                        x: col * (this.blockWidth + 5) + 35,
                        y: row * (this.blockHeight + 5) + 50,
                        width: this.blockWidth,
                        height: this.blockHeight,
                        vocab: vocabulary[vocabIndex],
                        destroyed: false,
                        color: this.getBlockColor(row)
                    });
                    vocabIndex++;
                }
            }
        }
    }

    getBlockColor(row) {
        const colors = [
            '#F7CAC9', // rose-quartz
            '#92A8D1', // serenity
            '#FDE8E7', // rose-quartz-light
            '#E8F0F8', // serenity-light
            '#E8B4B3', // rose-quartz-dark
            '#7A9BC8'  // serenity-dark
        ];
        return colors[row % colors.length];
    }

    bindEvents() {
        // マウス移動でパドル制御
        this.canvas.addEventListener('mousemove', (e) => {
            if (this.isRunning) {
                const rect = this.canvas.getBoundingClientRect();
                this.paddle.x = e.clientX - rect.left - this.paddleWidth / 2;
                
                // パドルが画面外に出ないよう制限
                this.paddle.x = Math.max(0, Math.min(this.canvas.width - this.paddleWidth, this.paddle.x));
            }
        });

        // クリックでゲーム開始
        this.canvas.addEventListener('click', () => {
            if (!this.isRunning && !this.isPaused) {
                this.startGame();
            }
        });
    }

    startGame() {
        this.isRunning = true;
        document.getElementById('game-message').style.display = 'none';
        document.getElementById('start-breakout').style.display = 'none';
        document.getElementById('pause-breakout').style.display = 'inline-block';
        this.gameLoop();
    }

    gameLoop() {
        if (!this.isRunning || this.isPaused) return;

        this.update();
        this.render();
        requestAnimationFrame(() => this.gameLoop());
    }

    update() {
        // ボール移動
        this.ball.x += this.ball.dx;
        this.ball.y += this.ball.dy;

        // 壁との衝突判定
        if (this.ball.x <= this.ball.size || this.ball.x >= this.canvas.width - this.ball.size) {
            this.ball.dx = -this.ball.dx;
        }
        if (this.ball.y <= this.ball.size) {
            this.ball.dy = -this.ball.dy;
        }

        // パドルとの衝突判定
        if (this.ball.y >= this.paddle.y - this.ball.size &&
            this.ball.x >= this.paddle.x &&
            this.ball.x <= this.paddle.x + this.paddle.width) {
            this.ball.dy = -Math.abs(this.ball.dy);
            
            // パドルの位置によってボールの角度を変える
            const hitPos = (this.ball.x - this.paddle.x) / this.paddle.width;
            this.ball.dx = (hitPos - 0.5) * 6;
        }

        // ブロックとの衝突判定
        this.blocks.forEach(block => {
            if (!block.destroyed && this.isColliding(this.ball, block)) {
                block.destroyed = true;
                this.ball.dy = -this.ball.dy;
                this.score += 100;
                
                // 学習単語追加
                this.learnedWords.push(block.vocab);
                this.updateUI();
                
                // メンバーメッセージ表示
                if (window.koreanLearningGame) {
                    window.koreanLearningGame.showMemberMessage('correct');
                }
            }
        });

        // ボールが下に落ちた場合
        if (this.ball.y > this.canvas.height) {
            this.lives--;
            if (this.lives <= 0) {
                this.gameOver();
            } else {
                this.resetBall();
            }
        }

        // 全ブロック破壊チェック
        const activeBlocks = this.blocks.filter(block => !block.destroyed);
        if (activeBlocks.length === 0) {
            this.gameComplete();
        }
    }

    isColliding(ball, block) {
        return ball.x >= block.x - ball.size &&
               ball.x <= block.x + block.width + ball.size &&
               ball.y >= block.y - ball.size &&
               ball.y <= block.y + block.height + ball.size;
    }

    render() {
        // 画面クリア
        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        // ブロック描画
        this.blocks.forEach(block => {
            if (!block.destroyed) {
                this.ctx.fillStyle = block.color;
                this.ctx.fillRect(block.x, block.y, block.width, block.height);
                
                // 韓国語単語描画
                this.ctx.fillStyle = '#333';
                this.ctx.font = '14px "Nanum Gothic", sans-serif';
                this.ctx.textAlign = 'center';
                this.ctx.fillText(
                    block.vocab.korean, 
                    block.x + block.width/2, 
                    block.y + block.height/2 + 5
                );
            }
        });

        // パドル描画
        this.ctx.fillStyle = '#92A8D1';
        this.ctx.fillRect(this.paddle.x, this.paddle.y, this.paddle.width, this.paddle.height);

        // ボール描画
        this.ctx.fillStyle = '#F7CAC9';
        this.ctx.beginPath();
        this.ctx.arc(this.ball.x, this.ball.y, this.ball.size, 0, Math.PI * 2);
        this.ctx.fill();
    }

    updateUI() {
        document.getElementById('breakout-score').textContent = this.score;
        document.getElementById('breakout-lives').textContent = this.lives;
        
        const activeBlocks = this.blocks.filter(block => !block.destroyed);
        document.getElementById('blocks-remaining').textContent = activeBlocks.length;
        
        const progress = ((this.blocks.length - activeBlocks.length) / this.blocks.length) * 100;
        document.getElementById('breakout-progress').style.width = `${progress}%`;
    }

    resetBall() {
        this.ball.x = this.canvas.width / 2;
        this.ball.y = this.canvas.height / 2;
        this.ball.dx = 3 * (Math.random() > 0.5 ? 1 : -1);
        this.ball.dy = -3;
    }

    gameOver() {
        this.isRunning = false;
        document.getElementById('game-message').textContent = '게임 오버! 다시 도전해보세요!';
        document.getElementById('game-message').style.display = 'block';
        document.getElementById('start-breakout').style.display = 'inline-block';
        document.getElementById('pause-breakout').style.display = 'none';
    }

    gameComplete() {
        this.isRunning = false;
        document.getElementById('game-message').textContent = '축하합니다! 모든 블록을 부쉈습니다!';
        document.getElementById('game-message').style.display = 'block';
        document.getElementById('start-breakout').style.display = 'inline-block';
        document.getElementById('pause-breakout').style.display = 'none';
        
        // 완료メッセージ
        if (window.koreanLearningGame) {
            window.koreanLearningGame.showMemberMessage('complete');
        }
    }

    pauseGame() {
        this.isPaused = !this.isPaused;
        if (!this.isPaused) {
            this.gameLoop();
        }
    }
}

