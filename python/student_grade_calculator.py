"""
نظام حساب درجات الطلاب باستخدام Python
(Student Grade Calculator System)

الوظيفة:
إدخال عدد الطلاب ودرجاتهم مع التحقق من صحة المدخلات، وتحديد حالة
كل طالب (ناجح أو راسب)، وحساب المجموع والمتوسط وأعلى وأقل درجة
وعدد الناجحين والراسبين، ثم عرض التقرير النهائي.
"""


# دالة لقراءة عدد الطلاب والتحقق من أنه عدد صحيح أكبر من صفر
def read_student_count(prompt_message):
    # حلقة تكرار تستمر حتى يدخل المستخدم عددًا صحيحًا صالحًا
    while True:
        print(prompt_message)
        raw_value = input()
        try:
            # تحويل المدخل النصي إلى عدد صحيح
            count = int(raw_value)
        except ValueError:
            # يتم تنفيذ هذا الجزء إذا أدخل المستخدم حروفًا أو عددًا عشريًا
            print("خطأ في الإدخال: يرجى إدخال عدد صحيح فقط (مثل 3 أو 5).")
        else:
            # التحقق من أن العدد أكبر من صفر باستخدام if و elif و else
            if count < 0:
                print("خطأ في الإدخال: لا يمكن أن يكون عدد الطلاب سالبًا.")
            elif count == 0:
                print("خطأ في الإدخال: يجب أن يكون عدد الطلاب أكبر من صفر.")
            else:
                return count


# دالة لقراءة درجة طالب واحد والتحقق من أنها رقم بين 0 و 100
def read_student_grade(student_number):
    # حلقة تكرار تعيد طلب الدرجة عند إدخال قيمة غير صحيحة
    while True:
        print("أدخل درجة الطالب رقم", student_number, "(من 0 إلى 100):")
        raw_value = input()
        try:
            # تحويل المدخل النصي إلى عدد عشري لقبول الدرجات الصحيحة والعشرية
            grade = float(raw_value)
        except ValueError:
            # رسالة واضحة عند إدخال نص غير رقمي أو ترك الحقل فارغًا
            print("خطأ في الإدخال: يرجى إدخال درجة رقمية صحيحة بين 0 و 100.")
        else:
            # التحقق من أن الدرجة ضمن النطاق المسموح به وليست قيمة غير معرفة
            if grade != grade:
                print("خطأ في الإدخال: القيمة المدخلة غير صالحة، يرجى المحاولة مجددًا.")
            elif grade < 0:
                print("خطأ في الإدخال: الدرجة لا يمكن أن تكون أقل من 0.")
            elif grade > 100:
                print("خطأ في الإدخال: الدرجة لا يمكن أن تكون أكبر من 100.")
            else:
                return grade


# دالة لتحديد حالة الطالب بناءً على درجة النجاح المعتمدة (60)
def determine_status(grade):
    # استخدام الشرط if و else لتحديد النجاح أو الرسوب
    if grade >= 60:
        return "ناجح"
    else:
        return "راسب"


# دالة لمقارنة الدرجة الحالية مع أعلى درجة مسجلة وإرجاع الأكبر
def get_highest(current_highest, new_grade):
    # مقارنة شرطية بدون استخدام دوال جاهزة مثل الدوال الخاصة بالمجموعات
    if new_grade > current_highest:
        return new_grade
    else:
        return current_highest


# دالة لمقارنة الدرجة الحالية مع أقل درجة مسجلة وإرجاع الأصغر
def get_lowest(current_lowest, new_grade):
    # مقارنة شرطية لتحديد القيمة الأصغر بين الدرجتين
    if new_grade < current_lowest:
        return new_grade
    else:
        return current_lowest


# دالة لحساب المتوسط الحسابي مع التحقق من عدم القسمة على صفر
def calculate_average(total_grades, student_count):
    if student_count > 0:
        return total_grades / student_count
    else:
        return 0.0


# دالة لتحديد التقدير العام للشعبة اعتمادًا على المتوسط الحسابي
def get_class_rating(average_grade):
    if average_grade >= 90:
        return "ممتاز"
    elif average_grade >= 80:
        return "جيد جدًا"
    elif average_grade >= 70:
        return "جيد"
    elif average_grade >= 60:
        return "مقبول"
    else:
        return "ضعيف (يحتاج إلى تحسين)"


# دالة لعرض درجة الطالب وحالته مباشرة بعد إدخالها
def display_student_result(student_number, grade, status):
    print("----------------------------------------")
    print("نتيجة الطالب رقم:", student_number)
    print("الدرجة:", format(grade, ".2f"))
    print("الحالة:", status)
    print("----------------------------------------")


# دالة لطباعة التقرير النهائي الشامل لجميع النتائج
def display_final_report(
    student_count,
    total_grades,
    average_grade,
    highest_grade,
    lowest_grade,
    passed_count,
    failed_count,
    class_rating,
):
    print("========================================")
    print("التقرير النهائي لدرجات الطلاب")
    print("========================================")
    print("عدد الطلاب:", student_count)
    print("مجموع الدرجات:", format(total_grades, ".2f"))
    print("المتوسط:", format(average_grade, ".2f"))
    print("أعلى درجة:", format(highest_grade, ".2f"))
    print("أقل درجة:", format(lowest_grade, ".2f"))
    print("عدد الناجحين:", passed_count)
    print("عدد الراسبين:", failed_count)
    print("التقدير العام للشعبة:", class_rating)
    print("========================================")


# الدالة الرئيسية التي تنسق خطوات تنفيذ البرنامج بالكامل
def main():
    # طباعة ترويسة ترحيبية واضحة للبرنامج
    print("========================================")
    print("نظام حساب درجات الطلاب باستخدام Python")
    print("Student Grade Calculator System")
    print("========================================")

    # قراءة عدد الطلاب والتحقق من صحته
    student_count = read_student_count(
        "أدخل عدد الطلاب (عدد صحيح أكبر من صفر):"
    )
    print("تم قبول عدد الطلاب:", student_count)

    # تهيئة المتغيرات البسيطة لتخزين المجاميع والعدادات بدون قوائم
    total_grades = 0.0
    passed_count = 0
    failed_count = 0
    highest_grade = 0.0
    lowest_grade = 0.0

    # حلقة for للمرور على جميع الطلاب من 1 إلى عدد الطلاب
    for student_number in range(1, student_count + 1):
        # إدخال درجة الطالب والتحقق من أنها بين 0 و 100
        grade = read_student_grade(student_number)

        # تحديد حالة الطالب (ناجح أو راسب)
        status = determine_status(grade)

        # عرض درجة الطالب وحالته مباشرة
        display_student_result(student_number, grade, status)

        # إضافة الدرجة إلى المجموع الكلي
        total_grades = total_grades + grade

        # تحديث أعلى درجة وأقل درجة باستخدام المقارنات الشرطية
        if student_number == 1:
            # أول طالب يصبح هو القيمة الابتدائية لأعلى وأقل درجة
            highest_grade = grade
            lowest_grade = grade
        else:
            highest_grade = get_highest(highest_grade, grade)
            lowest_grade = get_lowest(lowest_grade, grade)

        # تحديث عداد الناجحين أو الراسبين
        if status == "ناجح":
            passed_count = passed_count + 1
        else:
            failed_count = failed_count + 1

    # حساب المتوسط الحسابي وتحديد التقدير العام للشعبة
    average_grade = calculate_average(total_grades, student_count)
    class_rating = get_class_rating(average_grade)

    # عرض التقرير النهائي بجميع النتائج
    display_final_report(
        student_count,
        total_grades,
        average_grade,
        highest_grade,
        lowest_grade,
        passed_count,
        failed_count,
        class_rating,
    )


# نقطة بداية تشغيل البرنامج
if __name__ == "__main__":
    main()
