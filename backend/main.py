from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import List, Optional
import re

app = FastAPI(title="CodeBuddy API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


class ReviewRequest(BaseModel):
    code: str
    language: str
    api_key: Optional[str] = None
    model: str = "glm-4"


class ReviewResult(BaseModel):
    type: str  # bug, optimization, suggestion, security
    severity: str  # high, medium, low
    line: Optional[int]
    message: str
    suggestion: Optional[str] = None


@app.post("/api/review")
async def review_code(request: ReviewRequest):
    """代码审查"""
    issues = analyze_code(request.code, request.language)
    return {"issues": issues, "count": len(issues)}


def analyze_code(code: str, language: str) -> List[dict]:
    """分析代码问题"""
    issues = []
    lines = code.split('\n')
    
    # 通用检查
    for i, line in enumerate(lines, 1):
        # 检查TODO
        if 'TODO' in line or 'FIXME' in line:
            issues.append({
                "type": "suggestion",
                "severity": "low",
                "line": i,
                "message": f"发现待办事项: {line.strip()}",
                "suggestion": "完成此TODO后再提交代码"
            })
        
        # 检查print调试
        if re.search(r'print\s*\(', line) and 'debug' not in line.lower():
            issues.append({
                "type": "suggestion",
                "severity": "low",
                "line": i,
                "message": "发现print语句，可能是调试代码",
                "suggestion": "生产环境建议移除或使用日志"
            })
    
    # 语言特定检查
    if language == 'python':
        issues.extend(check_python(code, lines))
    elif language in ['javascript', 'typescript']:
        issues.extend(check_js(code, lines))
    
    return issues


def check_python(code: str, lines: list) -> List[dict]:
    """Python代码检查"""
    issues = []
    
    for i, line in enumerate(lines, 1):
        # 检查== None
        if re.search(r'==\s*None', line):
            issues.append({
                "type": "suggestion",
                "severity": "medium",
                "line": i,
                "message": "使用 'is None' 代替 '== None'",
                "suggestion": line.replace('== None', 'is None')
            })
        
        # 检查bare except
        ifcept\s*:', line):
            re.search(r'ex issues.append({
                "type": "security",
                "severity": "high",
                "line": i,
                "message": "避免使用裸except",
                "suggestion": "使用 except Exception as e: 捕获具体异常"
            })
        
        # 检查硬编码密码
        if re.search(r'password\s*=\s*["\']', line, re.I):
            issues.append({
                "type": "security",
                "severity": "high",
                "line": i,
                "message": "发现硬编码密码",
                "suggestion": "使用环境变量或配置文件"
            })
        
        # 检查未使用变量
        if re.match(r'^\s*[a-z_][a-z0-9_]*\s*=\s*.+$', line) and i < len(lines):
            if lines[i-1] and not any(x in lines[i-1] for x in ['def ', 'class ', 'if ', 'for ', 'while ']):
                # 简化检查
                pass
    
    return issues


def check_js(code: str, lines: list) -> List[dict]:
    """JavaScript代码检查"""
    issues = []
    
    for i, line in enumerate(lines, 1):
        # 检查console.log
        if 'console.log' in line:
            issues.append({
                "type": "suggestion",
                "severity": "low",
                "line": i,
                "message": "发现console.log",
                "suggestion": "生产环境建议使用日志库"
            })
        
        # 检查var
        if re.search(r'\bvar\s+', line):
            issues.append({
                "type": "suggestion",
                "severity": "medium",
                "line": i,
                "message": "建议使用const/let代替var",
                "suggestion": "const是块级作用域，更安全"
            })
        
        # 检查==
        if re.search(r'==\s*(?!=)', line) and '===' not in line:
            issues.append({
                "type": "suggestion",
                "severity": "medium",
                "line": i,
                "message": "建议使用===代替==",
                "suggestion": "===进行严格比较，避免类型转换"
            })
    
    return issues


@app.get("/")
async def root():
    return {"message": "CodeBuddy API", "version": "1.0.0"}
