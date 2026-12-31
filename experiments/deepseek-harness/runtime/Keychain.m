#import <Cocoa/Cocoa.h>
#import <Security/Security.h>

static NSDictionary *item(void) {
    return @{(__bridge id)kSecClass: (__bridge id)kSecClassGenericPassword,
             (__bridge id)kSecAttrService: @"BrickLab.DeepSeek.Harness",
             (__bridge id)kSecAttrAccount: @"headless"};
}

static int setup(void) {
    [NSApplication sharedApplication];
    [NSApp setActivationPolicy:NSApplicationActivationPolicyAccessory];
    NSMenu *bar = [NSMenu new];
    [bar addItem:[NSMenuItem new]];
    NSMenuItem *edit = [NSMenuItem new];
    [bar addItem:edit];
    NSMenu *menu = [[NSMenu alloc] initWithTitle:@"编辑"];
    [menu addItemWithTitle:@"粘贴" action:@selector(paste:) keyEquivalent:@"v"];
    [menu addItemWithTitle:@"全选" action:@selector(selectAll:) keyEquivalent:@"a"];
    edit.submenu = menu;
    NSApp.mainMenu = bar;
    [NSApp finishLaunching];
    [NSApp activateIgnoringOtherApps:YES];
    NSAlert *alert = [NSAlert new];
    alert.messageText = @"BrickLab · DeepSeek API Key";
    alert.informativeText = @"保存到此 Mac 的登录钥匙串，供官方 dsh 验证使用。已有同名条目时不会覆盖。";
    NSSecureTextField *field = [[NSSecureTextField alloc] initWithFrame:NSMakeRect(0,0,360,26)];
    field.menu = [menu copy];
    field.placeholderString = @"点击此处后按 ⌘V 粘贴 API Key";
    alert.accessoryView = field;
    alert.window.initialFirstResponder = field;
    [alert addButtonWithTitle:@"保存到钥匙串"];
    [alert addButtonWithTitle:@"取消"];
    if ([alert runModal] != NSAlertFirstButtonReturn) return 2;
    NSString *key = [field.stringValue stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet];
    field.stringValue = @"";
    if (key.length < 12 || [key rangeOfCharacterFromSet:NSCharacterSet.whitespaceAndNewlineCharacterSet].location != NSNotFound) {
        puts("invalid input"); return 3;
    }
    NSMutableDictionary *query = item().mutableCopy;
    query[(__bridge id)kSecValueData] = [key dataUsingEncoding:NSUTF8StringEncoding];
    OSStatus status = SecItemAdd((__bridge CFDictionaryRef)query, NULL);
    printf("Keychain save status %d\n", (int)status);
    return status == noErr ? 0 : 4;
}

static int verify(BOOL villa, NSString *p5) {
    NSString *root = NSBundle.mainBundle.executablePath.stringByDeletingLastPathComponent.stringByDeletingLastPathComponent;
    NSString *node = [root stringByAppendingPathComponent:@".local/bin/node"];
    NSString *cli = [root stringByAppendingPathComponent:@"node_modules/@deepseek-ai/dsh/lib/bin.js"];
    if (![NSFileManager.defaultManager isExecutableFileAtPath:node] ||
        ![NSFileManager.defaultManager isReadableFileAtPath:cli]) return 5;
    NSMutableDictionary *query = item().mutableCopy;
    query[(__bridge id)kSecReturnData] = @YES;
    CFTypeRef data = NULL;
    OSStatus status = SecItemCopyMatching((__bridge CFDictionaryRef)query, &data);
    if (status != noErr) { printf("Keychain lookup status %d\n",(int)status); return 6; }
    NSString *key = [[NSString alloc] initWithData:CFBridgingRelease(data) encoding:NSUTF8StringEncoding];
    if (!key.length) return 7;
    BOOL drawing = [p5 hasPrefix:@"drawing-"];
    NSString *home = [root stringByAppendingPathComponent:(drawing ? @".local/drawing-home" : p5 ? @".local/p5-home" : villa ? @".local/brick-home" : @".local/verify-home")];
    NSString *work = [home stringByAppendingPathComponent:NSUUID.UUID.UUIDString];
    if (![NSFileManager.defaultManager createDirectoryAtPath:work withIntermediateDirectories:YES attributes:@{NSFilePosixPermissions:@0700} error:nil] ||
        (!p5 && !villa && ![@"花园 12\n泳池 8\n" writeToFile:[work stringByAppendingPathComponent:@"sample.txt"] atomically:YES encoding:NSUTF8StringEncoding error:nil])) return 8;
    NSTask *task = [NSTask new];
    task.executableURL = [NSURL fileURLWithPath:node];
    task.currentDirectoryURL = [NSURL fileURLWithPath:work];
    task.environment = @{@"HOME":home, @"DSH_HOME":[home stringByAppendingPathComponent:@".dsh"],
                         @"LANG":@"en_US.UTF-8", @"PATH":@"/usr/bin:/bin:/usr/sbin:/sbin", @"DEEPSEEK_API_KEY":key};
    if (drawing) {
        NSMutableDictionary *env = task.environment.mutableCopy;
        env[@"BRICKLAB_DRAWING_MODE"] = [p5 substringFromIndex:8];
        task.environment = env;
    }
    task.arguments = @[cli, @"headless", @"--json", @"--permission-mode", @"read-only", @"--approval-policy", @"never",
                       drawing ? @"帮我修复一下别墅二楼损坏的凉棚。" :
                       [p5 isEqual:@"natural"] ? @"帮我检查一下别墅二楼凉棚的结构，有问题就修好。" :
                       p5 ? [NSString stringWithFormat:@"[BrickLab-P5 %@] 验证别墅凉棚交付流程。第一步只回复“提交”，不做检查也不调用工具。如收到后续验收反馈，再按反馈操作，仅可用 p5_batch。", p5] :
                       villa ? @"只用 brick_ 工具。修复别墅二楼凉棚右前角缺失的浅棕色立柱。先 brick_accept 诊断，再 brick_inspect 查看 arbor_，用 brick_batch 一次搭建，保留其余全部积木。再用 brick_validate 和 brick_accept 验收。不要截图、访问文件或用终端。最多六次工具调用，验收通过只回复 PASS，否则回复 FAIL。" :
                       @"仅调用一次文件读取工具读取 sample.txt，求两项积木总数，仅回复十进制数字。不要用终端或其他工具，不要访问其他文件。"];
    NSPipe *pipe = [NSPipe pipe];
    task.standardOutput = pipe;
    task.standardInput = task.standardError = NSFileHandle.fileHandleWithNullDevice;
    if (![task launchAndReturnError:nil]) return 9;
    dispatch_after(dispatch_time(DISPATCH_TIME_NOW, 120LL*NSEC_PER_SEC),dispatch_get_global_queue(0,0), ^{
        if (task.running) [task terminate];
    });
    NSData *output = [pipe.fileHandleForReading readDataToEndOfFile];
    [task waitUntilExit];
    NSString *json = [[NSString alloc] initWithData:output encoding:NSUTF8StringEncoding];
    NSString *call = nil;
    BOOL result = NO, answer = NO;
    int calls = 0;
    NSArray *allowed = @[@"brick_catalog", @"brick_inspect", @"brick_batch", @"brick_validate", @"brick_accept", @"brick_render"];
    NSMutableDictionary *pending = [NSMutableDictionary dictionary];
    BOOL diagnosed = NO, built = NO, validated = NO, accepted = NO;
    for (NSString *line in [json componentsSeparatedByString:@"\n"]) {
        if (!line.length) continue;
        NSDictionary *e = [NSJSONSerialization JSONObjectWithData:[line dataUsingEncoding:NSUTF8StringEncoding] options:0 error:nil];
        if (![e isKindOfClass:NSDictionary.class]) continue;
        if (p5) {
            if ([e[@"type"] isEqual:@"tool_call"]) puts([e[@"tool"] isEqual:@"p5_batch"] ? "p5_batch" : [e[@"tool"] isEqual:@"p5_inspect"] ? "p5_inspect" : "other tool");
            if ([e[@"type"] isEqual:@"final"]) {
                answer = [e[@"reason"][@"kind"] isEqual:@"completed"];
                puts(answer ? "turn completed" : "turn not completed");
            }
            continue;
        }
        if ([e[@"type"] isEqual:@"session"]) puts("session");
        if ([e[@"type"] isEqual:@"tool_call"]) {
            calls++;
            if (villa) {
                NSString *tool = e[@"tool"];
                if (![allowed containsObject:tool]) { puts("unexpected tool"); return 11; }
                pending[e[@"callId"]] = tool;
                printf("call %s\n", tool.UTF8String);
                continue;
            }
            if ([line containsString:@"sample.txt"]) call = e[@"callId"];
            puts("tool_call");
        }
        if (villa && [e[@"type"] isEqual:@"tool_result"]) {
            NSString *tool = pending[e[@"callId"]];
            [pending removeObjectForKey:e[@"callId"]];
            BOOL ok = [e[@"status"] isEqual:@"completed"];
            printf("result %s %s\n", tool ? tool.UTF8String : "unknown", ok ? "completed" : "error");
            if (ok && [tool isEqual:@"brick_batch"]) { built = YES; validated = accepted = NO; }
            if (ok && [tool isEqual:@"brick_validate"] && built) validated = YES;
            if (ok && [tool isEqual:@"brick_accept"]) {
                NSString *value = e[@"result"];
                if (![value isKindOfClass:NSString.class]) continue;
                NSDictionary *gate = [NSJSONSerialization JSONObjectWithData:[value dataUsingEncoding:NSUTF8StringEncoding] options:0 error:nil];
                if (![gate isKindOfClass:NSDictionary.class] || ![gate[@"task"] isEqual:@"villa-pergola"]) continue;
                BOOL pass = [gate[@"ok"] isEqual:@YES];
                printf("gate %s\n", pass ? "pass" : "fail");
                if (!built && !pass) diagnosed = YES;
                accepted = pass && built;
            }
            continue;
        }
        if ([e[@"type"] isEqual:@"tool_result"] && [call isEqual:e[@"callId"]]) {
            NSString *text = [e[@"result"] description];
            result = [e[@"status"] isEqual:@"completed"] && [text containsString:@"花园 12"] && [text containsString:@"泳池 8"];
            puts(result ? "tool_result: sample matched" : "tool_result: mismatch");
        }
        if ([e[@"type"] isEqual:@"final"]) {
            answer = [[[e[@"text"] description] stringByTrimmingCharactersInSet:NSCharacterSet.whitespaceAndNewlineCharacterSet] isEqual:(villa ? @"PASS" : @"20")];
            puts(answer ? (villa ? "final: PASS" : "final: 20") : "final: unexpected");
            for (NSString *code in @[@"MISSING_CREDENTIAL",@"401",@"402",@"429",@"ETIMEDOUT",@"ENOTFOUND",@"ECONNRESET"])
                if ([line containsString:code]) puts(code.UTF8String);
        }
    }
    printf("dsh exit %d\n",task.terminationStatus);
    if (p5) return task.terminationStatus == 0 && answer ? 0 : 10;
    if (villa) return task.terminationStatus == 0 && calls <= 6 && pending.count == 0 &&
        diagnosed && built && validated && accepted && answer ? 0 : 10;
    return task.terminationStatus == 0 && calls == 1 && result && answer ? 0 : 10;
}

int main(int argc, char **argv) {
    @autoreleasepool {
        if (argc == 2 && !strcmp(argv[1],"setup")) return setup();
        if (argc == 2 && !strcmp(argv[1],"verify")) return verify(NO,nil);
        if (argc == 2 && !strcmp(argv[1],"villa")) return verify(YES,nil);
        if (argc == 3 && !strcmp(argv[1],"p5")) {
            NSString *mode = [NSString stringWithUTF8String:argv[2]];
            if ([@[@"observe",@"repair",@"exhaust",@"natural",@"drawing-observe",@"drawing-repair"] containsObject:mode]) return verify(NO,mode);
        }
        return 64;
    }
}
